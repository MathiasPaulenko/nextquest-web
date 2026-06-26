/**
 * Script para traducir los resumenes que faltan en español.
 * Usa MyMemory con reintentos y delays respetuosos.
 * Uso: cd apps/api && node tmp-fix-missing-es.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function translateWithRetry(text, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const encoded = encodeURIComponent(text.substring(0, 400));
      const url = `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|es`;
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });

      if (!res.ok) {
        console.log(`    MyMemory HTTP ${res.status}, reintento ${attempt + 1}/${maxRetries}`);
        await sleep(3000 * (attempt + 1));
        continue;
      }

      const json = await res.json();
      const translated = json.responseData?.translatedText;

      if (!translated || translated === text) {
        return null;
      }

      return translated;
    } catch (err) {
      console.log(`    Error traduccion intento ${attempt + 1}: ${err.message}`);
      await sleep(3000 * (attempt + 1));
    }
  }
  return null;
}

async function main() {
  const games = await prisma.game.findMany({
    where: {
      summary: { not: null },
      summaryEs: null,
    },
    select: { id: true, title: true, summary: true },
  });

  console.log(`Juegos con resumen sin traducir: ${games.length}\n`);

  let done = 0;
  let failed = 0;

  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    console.log(`[${i + 1}/${games.length}] ${g.title}`);

    const translated = await translateWithRetry(g.summary, 3);

    if (translated) {
      await prisma.game.update({
        where: { id: g.id },
        data: { summaryEs: translated },
      });
      console.log(`  ✓ Guardado: "${translated.substring(0, 60)}..."`);
      done++;
    } else {
      console.log(`  ✗ No se pudo traducir`);
      failed++;
    }

    // Esperar 2.5s entre peticiones para no saturar MyMemory
    if (i < games.length - 1) {
      await sleep(2500);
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
