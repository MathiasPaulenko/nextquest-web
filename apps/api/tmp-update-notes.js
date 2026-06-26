/**
 * Script para actualizar las notas de los juegos existentes desde play-plan.md
 * Uso: cd apps/api && node tmp-update-notes.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const fs = require('fs');
const path = require('path');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

function parsePlayPlan() {
  const mdPath = path.join(__dirname, '..', '..', 'ref', 'play-plan.md');
  const content = fs.readFileSync(mdPath, 'utf-8');
  const lines = content.split('\n');

  const games = [];
  let inTable = false;

  for (const line of lines) {
    if (line.startsWith('| Juego')) {
      inTable = true;
      continue;
    }
    if (inTable && line.startsWith('|')) {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length >= 6 && !parts[1].startsWith('-')) {
        const title = parts[1];
        if (title && !title.startsWith('Juego') && title !== '---') {
          const notes = parts[7] || null;
          if (notes) {
            games.push({ title, notes });
          }
        }
      }
    }
  }

  return games;
}

async function main() {
  const games = parsePlayPlan();
  console.log(`Encontrados ${games.length} juegos con notas en play-plan.md`);

  // Obtener el primer usuario (el que creo el seed)
  const user = await prisma.user.findFirst({
    orderBy: { createdAt: 'asc' },
  });

  if (!user) {
    console.log('No se encontro usuario');
    await prisma.$disconnect();
    return;
  }

  let updated = 0;
  for (const g of games) {
    // Buscar el juego por titulo
    const game = await prisma.game.findFirst({
      where: { title: g.title },
    });

    if (!game) {
      console.log(`Juego no encontrado: ${g.title}`);
      continue;
    }

    // Actualizar la entrada de biblioteca
    const entry = await prisma.libraryEntry.findFirst({
      where: { userId: user.id, gameId: game.id },
    });

    if (entry) {
      await prisma.libraryEntry.update({
        where: { id: entry.id },
        data: { notes: g.notes },
      });
      updated++;
      console.log(`Actualizado: ${g.title} -> "${g.notes}"`);
    } else {
      console.log(`Entrada no encontrada para: ${g.title}`);
    }
  }

  console.log(`\nTotal actualizados: ${updated}/${games.length}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
