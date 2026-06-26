/**
 * Script temporal para enriquecer los juegos seedeados con datos reales de IGDB.
 * Uso: cd apps/api && node tmp-enrich-igdb.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

const IGDB_BASE = 'https://api.igdb.com/v4';

// Mapeos IGDB → internos
const GENRE_MAP = {
  'Action': 'ACTION', 'Adventure': 'ADVENTURE', 'RPG': 'RPG',
  'Strategy': 'STRATEGY', 'Shooter': 'SHOOTER', 'Platformer': 'PLATFORMER',
  'Puzzle': 'PUZZLE', 'Simulation': 'SIMULATION', 'Sports': 'SPORTS',
  'Racing': 'RACING', 'Fighting': 'FIGHTING', 'Horror': 'HORROR',
  'Roguelike': 'ROGUELIKE', 'Metroidvania': 'METROIDVANIA',
  'Visual Novel': 'VISUAL_NOVEL', 'Indie': 'INDIE', 'MMO': 'MMO',
  'Sandbox': 'SANDBOX', 'Rhythm': 'RHYTHM',
};

const PLATFORM_MAP = {
  'PC (Microsoft Windows)': 'PC', 'PlayStation 5': 'PS5', 'PlayStation 4': 'PS4',
  'Xbox Series X|S': 'XBOX_SERIES', 'Xbox One': 'XBOX_ONE',
  'Nintendo Switch': 'SWITCH', 'Steam Deck': 'STEAM_DECK',
  'iOS': 'MOBILE_IOS', 'Android': 'MOBILE_ANDROID',
};

function mapGenre(name) {
  return GENRE_MAP[name] || 'OTHER';
}

function mapPlatform(name) {
  return PLATFORM_MAP[name] || 'OTHER';
}

async function getIgdbToken() {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;
  const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;
  const res = await fetch(url, { method: 'POST' });
  const data = await res.json();
  return data.access_token;
}

async function searchIgdb(query, token) {
  const body = `search "${query.replace(/"/g, '\\"')}"; fields name,id; limit 3;`;
  const res = await fetch(`${IGDB_BASE}/games`, {
    method: 'POST',
    headers: {
      'Client-ID': process.env.IGDB_CLIENT_ID,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body,
  });
  if (!res.ok) return [];
  return res.json();
}

async function getGameDetails(igdbId, token) {
  const body = `fields name,slug,first_release_date,cover.url,summary,total_rating,aggregated_rating,rating,time_to_beat.normally,genres.id,genres.name,platforms.id,platforms.name; where id = ${igdbId};`;
  const res = await fetch(`${IGDB_BASE}/games`, {
    method: 'POST',
    headers: {
      'Client-ID': process.env.IGDB_CLIENT_ID,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body,
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data && data.length ? data[0] : null;
}

async function translateText(text) {
  if (!text) return null;
  try {
    const encoded = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|es`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const json = await res.json();
    const t = json.responseData?.translatedText;
    return t && t !== text ? t : null;
  } catch {
    return null;
  }
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  const games = await prisma.game.findMany({
    where: { externalSource: 'PLAYPLAN' },
  });

  console.log(`Encontrados ${games.length} juegos para enriquecer\n`);

  let skipped = 0, success = 0, failed = 0;

  const token = await getIgdbToken();
  console.log('Token IGDB obtenido\n');

  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    console.log(`[${i + 1}/${games.length}] ${g.title}`);

    const search = await searchIgdb(g.title, token);
    if (!search || search.length === 0) {
      console.log('  → No encontrado en IGDB');
      skipped++;
      await sleep(300);
      continue;
    }

    const match = search.find(s => s.name.toLowerCase().includes(g.title.toLowerCase()) || g.title.toLowerCase().includes(s.name.toLowerCase())) || search[0];
    const details = await getGameDetails(match.id, token);

    if (!details) {
      console.log('  → Error obteniendo detalles');
      failed++;
      await sleep(300);
      continue;
    }

    const translated = details.summary ? await translateText(details.summary) : null;

    try {
      await prisma.$transaction(async (tx) => {
        // Borrar géneros y plataformas existentes
        await tx.gameGenre.deleteMany({ where: { gameId: g.id } });
        await tx.gamePlatform.deleteMany({ where: { gameId: g.id } });

        // Actualizar datos del juego
        await tx.game.update({
          where: { id: g.id },
          data: {
            externalSource: 'IGDB',
            externalId: String(details.id),
            slug: details.slug || g.slug,
            releaseYear: details.first_release_date ? new Date(details.first_release_date * 1000).getFullYear() : null,
            coverUrl: details.cover ? `https:${details.cover.url.replace('t_thumb', 't_cover_big')}` : null,
            summary: details.summary || g.summary,
            summaryEs: translated,
            durationMainHours: details.time_to_beat?.normally ? details.time_to_beat.normally / 3600 : g.durationMainHours,
            aggregatedRating: details.total_rating ?? details.aggregated_rating ?? details.rating ?? g.aggregatedRating,
          },
        });

        // Crear géneros
        if (details.genres) {
          for (const genre of details.genres) {
            const code = mapGenre(genre.name);
            await tx.genre.upsert({
              where: { code },
              update: {},
              create: { code, name: genre.name },
            });
            await tx.gameGenre.create({
              data: { gameId: g.id, genreId: code },
            });
          }
        }

        // Crear plataformas
        if (details.platforms) {
          for (const plat of details.platforms) {
            const code = mapPlatform(plat.name);
            await tx.platform.upsert({
              where: { code },
              update: {},
              create: { code, name: plat.name },
            });
            await tx.gamePlatform.create({
              data: { gameId: g.id, platformId: code },
            });
          }
        }
      });

      console.log(`  → OK ${details.cover ? 'con cover' : 'sin cover'}, ${details.summary ? 'con resumen' : 'sin resumen'}${translated ? ' (es)' : ''}`);
      success++;
    } catch (err) {
      console.log(`  → Error actualizando BD:`, err.message);
      failed++;
    }

    // IGDB rate limit: ~4 req/sec
    await sleep(300);
  }

  console.log(`\n=== Resultado ===`);
  console.log(`Total:     ${games.length}`);
  console.log(`Exito:     ${success}`);
  console.log(`No encontrados: ${skipped}`);
  console.log(`Fallidos:  ${failed}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
