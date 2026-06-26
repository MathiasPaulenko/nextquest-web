import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { IGDBGenreMap, IGDBPlatformMap } from '@nextquest/shared-types';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

interface IGDBGame {
  id: number;
  name: string;
  slug: string;
  first_release_date?: number;
  cover?: { url: string };
  summary?: string;
  time_to_beat?: { normally?: number; hastily?: number; completely?: number };
  aggregated_rating?: number;
  genres?: { id: number; name: string }[];
  platforms?: { id: number; name: string }[];
}

function mapGenreName(name: string): string {
  return IGDBGenreMap[name] || 'OTHER';
}

function mapPlatformName(name: string): string {
  return IGDBPlatformMap[name] || 'OTHER';
}

async function getToken(clientId: string, clientSecret: string): Promise<string> {
  const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;
  const res = await fetch(url, { method: 'POST' });
  if (!res.ok) throw new Error(`Twitch OAuth failed: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

async function searchIGDB(name: string, token: string, clientId: string): Promise<IGDBGame | null> {
  const body = `search "${name.replace(/"/g, '\\"')}"; fields name,slug,first_release_date,cover.url,summary,aggregated_rating,genres.id,genres.name,platforms.id,platforms.name; limit 1;`;
  const res = await fetch('https://api.igdb.com/v4/games', {
    method: 'POST',
    headers: { 'Client-ID': clientId, Authorization: `Bearer ${token}`, 'Content-Type': 'text/plain' },
    body,
  });
  if (!res.ok) {
    console.error('IGDB search failed for', name, res.status);
    return null;
  }
  const data = (await res.json()) as IGDBGame[];
  return data && data.length > 0 ? data[0] : null;
}

async function main() {
  const clientId = process.env.IGDB_CLIENT_ID!;
  const clientSecret = process.env.IGDB_CLIENT_SECRET!;

  if (!clientId || !clientSecret) {
    console.error('Missing IGDB_CLIENT_ID or IGDB_CLIENT_SECRET');
    process.exit(1);
  }

  console.log('Getting Twitch token...');
  const token = await getToken(clientId, clientSecret);
  console.log('Token OK');

  // Find all MANUAL (offline seed) games
  const games = await prisma.game.findMany({
    where: { OR: [{ externalSource: 'MANUAL' }, { coverUrl: null }] },
    select: { id: true, title: true },
  });

  console.log(`Found ${games.length} games to enrich`);

  let enriched = 0;
  let failed = 0;

  for (let i = 0; i < games.length; i++) {
    const game = games[i];
    console.log(`[${i + 1}/${games.length}] Searching: ${game.title}`);

    try {
      const igdb = await searchIGDB(game.title, token, clientId);
      if (!igdb) {
        console.log('  -> Not found');
        failed++;
        continue;
      }

      // Delete existing genre/platform relations to avoid conflicts
      await prisma.gameGenre.deleteMany({ where: { gameId: game.id } });
      await prisma.gamePlatform.deleteMany({ where: { gameId: game.id } });

      // Update game with IGDB data
      await prisma.game.update({
        where: { id: game.id },
        data: {
          externalSource: 'IGDB',
          externalId: String(igdb.id),
          slug: igdb.slug,
          releaseYear: igdb.first_release_date ? new Date(igdb.first_release_date * 1000).getFullYear() : null,
          coverUrl: igdb.cover ? `https:${igdb.cover.url.replace('t_thumb', 't_cover_big')}` : null,
          summary: igdb.summary || null,
          durationMainHours: null,
          durationExtraHours: null,
          duration100Hours: null,
          aggregatedRating: igdb.aggregated_rating || null,
          genres: {
            create: [...new Map((igdb.genres || []).map((g) => [mapGenreName(g.name), g])).values()].map((g) => ({
              genre: {
                connectOrCreate: {
                  where: { code: mapGenreName(g.name) },
                  create: { code: mapGenreName(g.name), name: g.name },
                },
              },
            })),
          },
          platforms: {
            create: [...new Map((igdb.platforms || []).map((p) => [mapPlatformName(p.name), p])).values()].map((p) => ({
              platform: {
                connectOrCreate: {
                  where: { code: mapPlatformName(p.name) },
                  create: { code: mapPlatformName(p.name), name: p.name },
                },
              },
            })),
          },
        },
      });

      console.log(`  -> Enriched: ${igdb.name}`);
      enriched++;

      // Rate limit: IGDB allows 4 requests per second
      await new Promise((r) => setTimeout(r, 260));
    } catch (err: any) {
      console.error(`  -> Error:`, err.message || err);
      failed++;
    }
  }

  console.log(`\nDone. Enriched: ${enriched}, Failed: ${failed}, Total: ${games.length}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
