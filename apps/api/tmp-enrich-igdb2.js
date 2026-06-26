/**
 * Script temporal para enriquecer juegos seedeados con datos reales de IGDB.
 * Version 2: rate limiting mas conservador y mejor manejo de errores.
 * Uso: cd apps/api && node tmp-enrich-igdb2.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

const IGDB_BASE = 'https://api.igdb.com/v4';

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

let IGDB_TOKEN = null;

async function getIgdbToken() {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;
  const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;
  const res = await fetch(url, { method: 'POST' });
  const data = await res.json();
  return data.access_token;
}

async function igdbRequest(endpoint, body) {
  const res = await fetch(`${IGDB_BASE}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Client-ID': process.env.IGDB_CLIENT_ID,
      Authorization: `Bearer ${IGDB_TOKEN}`,
      'Content-Type': 'text/plain',
    },
    body,
  });

  if (res.status === 429) {
    console.log('  → Rate limited, esperando 2s...');
    await sleep(2000);
    return igdbRequest(endpoint, body);
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IGDB ${res.status}: ${text.substring(0, 100)}`);
  }

  return res.json();
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function searchIgdb(query) {
  const body = `search "${query.replace(/"/g, '\\"')}"; fields name,id; limit 5;`;
  return igdbRequest('games', body);
}

async function getGameDetails(igdbId) {
  const body = `fields name,slug,first_release_date,cover.url,summary,total_rating,aggregated_rating,rating,genres.id,genres.name,platforms.id,platforms.name; where id = ${igdbId};`;
  const data = await igdbRequest('games', body);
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

function mapGenre(name) {
  return GENRE_MAP[name] || 'OTHER';
}

function mapPlatform(name) {
  return PLATFORM_MAP[name] || 'OTHER';
}

async function main() {
  const games = await prisma.game.findMany({
    where: { externalSource: 'PLAYPLAN' },
  });

  console.log(`Encontrados ${games.length} juegos para enriquecer\n`);

  IGDB_TOKEN = await getIgdbToken();
  console.log('Token IGDB obtenido\n');

  let skipped = 0, success = 0, failed = 0;

  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    console.log(`[${i + 1}/${games.length}] ${g.title}`);

    try {
      const search = await searchIgdb(g.title);
      if (!search || search.length === 0) {
        console.log('  → No encontrado en IGDB');
        skipped++;
        await sleep(500);
        continue;
      }

      // Buscar mejor coincidencia
      const match = search.find(s =>
        s.name.toLowerCase() === g.title.toLowerCase() ||
        s.name.toLowerCase().includes(g.title.toLowerCase()) ||
        g.title.toLowerCase().includes(s.name.toLowerCase())
      ) || search[0];

      await sleep(500);

      const details = await getGameDetails(match.id);
      if (!details) {
        console.log('  → Sin detalles');
        skipped++;
        await sleep(500);
        continue;
      }

      const translated = details.summary ? await translateText(details.summary) : null;

      await prisma.$transaction(async (tx) => {
        await tx.gameGenre.deleteMany({ where: { gameId: g.id } });
        await tx.gamePlatform.deleteMany({ where: { gameId: g.id } });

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
            durationMainHours: g.durationMainHours,
            aggregatedRating: details.total_rating ?? details.aggregated_rating ?? details.rating ?? g.aggregatedRating,
          },
        });

        if (details.genres) {
          const seenGenres = new Set();
          for (const genre of details.genres) {
            const code = mapGenre(genre.name);
            if (seenGenres.has(code)) continue;
            seenGenres.add(code);
            await tx.genre.upsert({
              where: { code },
              update: {},
              create: { code, name: genre.name },
            });
            await tx.gameGenre.upsert({
              where: { gameId_genreId: { gameId: g.id, genreId: code } },
              update: {},
              create: { gameId: g.id, genreId: code },
            });
          }
        }

        if (details.platforms) {
          const seenPlatforms = new Set();
          for (const plat of details.platforms) {
            const code = mapPlatform(plat.name);
            if (seenPlatforms.has(code)) continue;
            seenPlatforms.add(code);
            await tx.platform.upsert({
              where: { code },
              update: {},
              create: { code, name: plat.name },
            });
            await tx.gamePlatform.upsert({
              where: { gameId_platformId: { gameId: g.id, platformId: code } },
              update: {},
              create: { gameId: g.id, platformId: code },
            });
          }
        }
      });

      const hasCover = details.cover ? '✓ cover' : '✗ cover';
      const hasSummary = details.summary ? '✓ resumen' : '✗ resumen';
      const hasEs = translated ? '✓ es' : '✗ es';
      console.log(`  → OK  ${hasCover} | ${hasSummary} | ${hasEs}`);
      success++;

    } catch (err) {
      console.log(`  → Error: ${err.message}`);
      failed++;
    }

    await sleep(500);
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
