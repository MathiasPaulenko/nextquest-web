/**
 * Script para traducir resumenes faltantes con LibreTranslate (alternativa gratuita).
 * Uso: cd apps/api && node tmp-fix-libretranslate.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function translateLibre(text) {
  try {
    const res = await fetch('https://translate.argosopentech.com/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: text.substring(0, 500),
        source: 'en',
        target: 'es',
        format: 'text',
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.log(`    LibreTranslate HTTP ${res.status}`);
      return null;
    }

    const json = await res.json();
    const t = json.translatedText;
    return t && t !== text ? t : null;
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

    const translated = await translateLibre(g.summary);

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

    // Esperar 3s entre peticiones
    if (i < games.length - 1) {
      await sleep(3000);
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
