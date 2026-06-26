/**
 * Script para reparar resumenes que guardaron el error de MyMemory.
 * Uso: cd apps/api && node tmp-fix-length.js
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
    if (!res.ok) return null;

    const json = await res.json();
    if (json && json[0] && json[0][0]) {
      const parts = json[0].map(p => p[0]).join('');
      return parts && parts !== text ? parts : null;
    }
    return null;
  } catch {
    return null;
  }
}

async function main() {
  const bad = await prisma.game.findMany({
    where: {
      summaryEs: { contains: 'QUERY LENGTH LIMIT' },
    },
    select: { id: true, title: true, summary: true, summaryEs: true },
  });

  const empty = await prisma.game.findMany({
    where: {
      summary: { not: null },
      summaryEs: null,
    },
    select: { id: true, title: true, summary: true },
  });

  console.log(`Resumenes con error: ${bad.length}`);
  console.log(`Resumenes vacios:    ${empty.length}\n`);

  const toFix = [...bad, ...empty];
  let done = 0;
  let failed = 0;

  for (let i = 0; i < toFix.length; i++) {
    const g = toFix[i];
    console.log(`[${i + 1}/${toFix.length}] ${g.title}`);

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

    if (i < toFix.length - 1) await sleep(2000);
  }

  console.log(`\nHechos: ${done}, Fallidos: ${failed}`);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
