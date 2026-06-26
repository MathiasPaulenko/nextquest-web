/**
 * Script para traducir resumenes faltantes con Google Translate (gtx).
 * Uso: cd apps/api && node tmp-fix-google.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function translateGoogle(text) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(text.substring(0, 400))}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });

    if (!res.ok) {
      console.log(`    Google HTTP ${res.status}`);
      return null;
    }

    const json = await res.json();
    // Response format: [[[translated, original, ...], ...], ...]
    if (json && json[0] && json[0][0]) {
      const parts = json[0].map(p => p[0]).join('');
      return parts && parts !== text ? parts : null;
    }
    return null;
  } catch (err) {
    console.log(`    Error: ${err.message}`);
    return null;
  }
}

async function main() {
  const games = await prisma.game.findMany({
    where: {
      summary: { not: null },
      summaryEs: null,
    },
    select: { id: true, title: true, summary: true },
  });

  console.log(`Juegos sin traducir: ${games.length}\n`);

  let done = 0;
  let failed = 0;

  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    console.log(`[${i + 1}/${games.length}] ${g.title}`);

    const translated = await translateGoogle(g.summary);

    if (translated) {
      await prisma.game.update({
        where: { id: g.id },
        data: { summaryEs: translated },
      });
      console.log(`  OK`);
      done++;
    } else {
      console.log(`  X Fallo`);
      failed++;
    }

    if (i < games.length - 1) {
      await sleep(2000);
    }
  }

  console.log(`\n=== Resultado ===`);
  console.log(`Total:    ${games.length}`);
  console.log(`Hechos:   ${done}`);
  console.log(`Fallidos: ${failed}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
