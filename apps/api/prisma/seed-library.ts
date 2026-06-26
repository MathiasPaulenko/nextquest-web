import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { IGDBGenreMap, IGDBPlatformMap } from '@nextquest/shared-types';
import * as fs from 'fs';
import * as path from 'path';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

interface ParsedGame {
  title: string;
  note: number | null;
  durationHours: number | null;
  platform: string;
  status: string;
  comment: string | null;
  steamDeck: string | null;
}

const STATUS_MAP: Record<string, string> = {
  'Done': 'COMPLETED',
  'No Terminado': 'ABANDONED',
  'No terminado': 'ABANDONED',
  'EP': 'IN_PROGRESS',
  'Continuara': 'IN_PROGRESS',
  'No Jugado': 'BACKLOG',
  '': 'BACKLOG',
};

const STORE_MAP: Record<string, string> = {
  'Steam': 'STEAM',
  'EpicGame': 'EPIC_GAMES',
  'gog': 'GOG',
  'Ubisoft': 'UBISOFT_CONNECT',
};

function parseDuration(val: string): number | null {
  if (!val) return null;
  const cleaned = val.replace(',', '.').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function parseMarkdownTable(filePath: string): ParsedGame[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const games: ParsedGame[] = [];

  let inTable = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      inTable = false;
      continue;
    }
    // Skip header and separator rows
    if (trimmed.includes('Juego') && trimmed.includes('Duracion')) {
      inTable = true;
      continue;
    }
    if (trimmed.match(/^\|[\s\-:]+\|/)) {
      continue;
    }
    if (!inTable) continue;

    const cells = trimmed.split('|').map((c) => c.trim()).filter((c) => c !== '');
    if (cells.length < 6) continue;

    const title = cells[0];
    const note = cells[1] ? parseFloat(cells[1].replace(',', '.')) : null;
    const duration = parseDuration(cells[2]);
    // cells[3] is ratio, skip
    const platform = cells[4];
    const status = cells[5] || '';
    const comment = cells[6] || null;
    const steamDeck = cells[7] || null;

    games.push({ title, note, durationHours: duration, platform, status, comment, steamDeck });
  }

  return games;
}

async function getTwitchToken(): Promise<{ token: string; clientId: string }> {
  const clientId = process.env.IGDB_CLIENT_ID!;
  const clientSecret = process.env.IGDB_CLIENT_SECRET!;

  if (!clientId || !clientSecret) {
    throw new Error('IGDB_CLIENT_ID and IGDB_CLIENT_SECRET must be set in .env');
  }

  const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;
  const res = await fetch(url, { method: 'POST' });
  if (!res.ok) throw new Error(`Twitch OAuth failed: ${res.status}`);
  const data = await res.json() as { access_token: string };
  return { token: data.access_token, clientId };
}

async function searchIGDB(title: string, token: string, clientId: string): Promise<any | null> {
  const body = `search "${title.replace(/"/g, '\\"')}"; fields name,slug,first_release_date,cover.url,summary,time_to_beat.normally,time_to_beat.hastily,time_to_beat.completely,aggregated_rating,genres.id,genres.name,platforms.id,platforms.name; limit 1;`;

  const res = await fetch('https://api.igdb.com/v4/games', {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body,
  });

  if (!res.ok) {
    console.warn(`  IGDB search failed for "${title}": ${res.status}`);
    return null;
  }

  const data = await res.json() as any[];
  return data && data.length > 0 ? data[0] : null;
}

function mapGenreName(name: string): string {
  return IGDBGenreMap[name] || 'OTHER';
}

function mapPlatformName(name: string): string {
  return IGDBPlatformMap[name] || 'OTHER';
}

async function importGame(igdbGame: any, parsed: ParsedGame) {
  const existing = await prisma.game.findFirst({
    where: { externalId: String(igdbGame.id), externalSource: 'IGDB' },
  });

  if (existing) {
    return existing;
  }

  const genreData = (igdbGame.genres || []).map((g: any) => ({
    code: mapGenreName(g.name),
    name: g.name,
  }));

  const platformData = (igdbGame.platforms || []).map((p: any) => ({
    code: mapPlatformName(p.name),
    name: p.name,
  }));

  const game = await prisma.game.create({
    data: {
      externalSource: 'IGDB',
      externalId: String(igdbGame.id),
      slug: igdbGame.slug,
      title: igdbGame.name,
      releaseYear: igdbGame.first_release_date
        ? new Date(igdbGame.first_release_date * 1000).getFullYear()
        : null,
      coverUrl: igdbGame.cover
        ? `https:${igdbGame.cover.url.replace('t_thumb', 't_cover_big')}`
        : null,
      summary: igdbGame.summary || null,
      durationMainHours: igdbGame.time_to_beat?.normally
        ? igdbGame.time_to_beat.normally / 3600
        : null,
      durationExtraHours: igdbGame.time_to_beat?.hastily
        ? igdbGame.time_to_beat.hastily / 3600
        : null,
      duration100Hours: igdbGame.time_to_beat?.completely
        ? igdbGame.time_to_beat.completely / 3600
        : null,
      aggregatedRating: igdbGame.aggregated_rating || null,
      genres: {
        create: genreData.map((g: any) => ({
          genre: {
            connectOrCreate: {
              where: { code: g.code },
              create: { code: g.code, name: g.name },
            },
          },
        })),
      },
      platforms: {
        create: platformData.map((p: any) => ({
          platform: {
            connectOrCreate: {
              where: { code: p.code },
              create: { code: p.code, name: p.name },
            },
          },
        })),
      },
    },
  });

  return game;
}

async function createBasicGame(parsed: ParsedGame) {
  const slug = parsed.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const game = await prisma.game.create({
    data: {
      externalSource: 'MANUAL',
      externalId: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      slug,
      title: parsed.title,
      durationMainHours: parsed.durationHours,
      aggregatedRating: parsed.note ? parsed.note * 10 : null, // note 0-10 -> 0-100
    },
  });

  return game;
}

async function createLibraryEntry(userId: string, gameId: string, parsed: ParsedGame) {
  const status = STATUS_MAP[parsed.status] || 'BACKLOG';

  // Determine priority based on ratio (higher ratio = higher priority)
  // Note: we don't have ratio in parsed, but we can infer from note/duration
  let priority = 3;
  if (parsed.note && parsed.durationHours && parsed.durationHours > 0) {
    const ratio = parsed.note / parsed.durationHours;
    if (ratio > 1.0) priority = 5;
    else if (ratio > 0.5) priority = 4;
    else if (ratio > 0.2) priority = 3;
    else if (ratio > 0.1) priority = 2;
    else priority = 1;
  }

  const existing = await prisma.libraryEntry.findUnique({
    where: { userId_gameId: { userId, gameId } },
  });

  if (existing) {
    console.warn(`  Entry already exists for "${parsed.title}"`);
    return existing;
  }

  const storeCode = STORE_MAP[parsed.platform] || 'MANUAL';

  const entry = await prisma.libraryEntry.create({
    data: {
      userId,
      gameId,
      status,
      userRating: parsed.note ? Math.round(parsed.note) : null,
      hoursTotal: parsed.durationHours,
      priority,
      notes: parsed.comment,
      stores: {
        create: [{ storeCode }],
      },
    },
  });

  return entry;
}

async function main() {
  const refPath = path.resolve(__dirname, '../../../ref/play-plan.md');
  console.log(`Reading ${refPath}...`);

  const games = parseMarkdownTable(refPath);
  console.log(`Found ${games.length} games`);

  // Create seed user
  const email = 'seed@nextquest.com';
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        password: 'seed-password-not-used',
        settings: { create: { weeklyHours: 6, onboardingCompleted: true } },
      },
    });
    console.log(`Created seed user: ${user.id}`);
  } else {
    console.log(`Using existing seed user: ${user.id}`);
  }

  // Try to get IGDB token; if not available, run in offline mode
  let token: string | null = null;
  let clientId: string | null = null;
  let offline = false;

  try {
    const creds = await getTwitchToken();
    token = creds.token;
    clientId = creds.clientId;
    console.log('IGDB token acquired');
  } catch {
    console.warn('IGDB credentials not found. Running in OFFLINE mode (basic games only).');
    console.warn('Set IGDB_CLIENT_ID and IGDB_CLIENT_SECRET in .env to import real IGDB data.');
    offline = true;
  }

  let imported = 0;
  let created = 0;
  let failed = 0;

  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    console.log(`[${i + 1}/${games.length}] ${g.title}`);

    try {
      if (!offline && token && clientId) {
        const igdbGame = await searchIGDB(g.title, token, clientId);

        if (igdbGame) {
          const game = await importGame(igdbGame, g);
          await createLibraryEntry(user.id, game.id, g);
          imported++;
          await new Promise((r) => setTimeout(r, 300));
          continue;
        }
      }

      // Fallback: create basic game
      const game = await createBasicGame(g);
      await createLibraryEntry(user.id, game.id, g);
      created++;
    } catch (err: any) {
      console.error(`  FAILED: ${err.message}`);
      failed++;
    }
  }

  console.log('\n--- Summary ---');
  console.log(`Imported from IGDB: ${imported}`);
  console.log(`Created basic:      ${created}`);
  console.log(`Failed:             ${failed}`);
  console.log(`Total:              ${games.length}`);
  if (offline) {
    console.log('\nTIP: Add IGDB_CLIENT_ID and IGDB_CLIENT_SECRET to .env and re-run for full metadata.');
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
