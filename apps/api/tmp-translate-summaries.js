/**
 * Script temporal para traducir todos los resumenes existentes de EN a ES.
 * Uso: cd apps/api && node tmp-translate-summaries.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function translateText(text) {
  try {
    const encoded = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|es`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });

    if (!res.ok) {
      console.warn(`  MyMemory HTTP ${res.status}, saltando...`);
      return null;
    }

    const json = await res.json();
    const translated = json.responseData?.translatedText;

    if (!translated || translated === text) {
      console.warn(`  Traduccion vacia o igual al original, saltando...`);
      return null;
    }

    return translated;
  } catch (err) {
    console.warn(`  Error traduciendo:`, err.message);
    return null;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const games = await prisma.game.findMany({
    where: {
      summary: { not: null },
      summaryEs: null,
    },
    select: { id: true, title: true, summary: true },
  });

  console.log(`Encontrados ${games.length} juegos con resumen sin traducir.`);

  let traducidos = 0;
  let fallidos = 0;

  for (let i = 0; i < games.length; i++) {
    const game = games[i];
    console.log(`\n[${i + 1}/${games.length}] ${game.title}`);

    const translated = await translateText(game.summary);

    if (translated) {
      await prisma.game.update({
        where: { id: game.id },
        data: { summaryEs: translated },
      });
      console.log(`  Guardado: "${translated.substring(0, 80)}..."`);
      traducidos++;
    } else {
      fallidos++;
    }

    // Esperar 1.5s entre peticiones para respetar rate limits de MyMemory
    if (i < games.length - 1) {
      await sleep(1500);
    }
  }

  console.log(`\n=== Resultado ===`);
  console.log(`Total juegos:     ${games.length}`);
  console.log(`Traducidos:       ${traducidos}`);
  console.log(`Fallidos:         ${fallidos}`);

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
