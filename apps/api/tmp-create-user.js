/**
 * Script temporal para crear usuario real con sus juegos.
 * Uso: cd apps/api && node tmp-create-user.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const argon2 = require('argon2');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: { email: 'user@nextquest.local' },
    include: { library: { include: { stores: true } }, settings: true },
  });

  if (!existingUser) {
    console.log('Usuario user@nextquest.local no encontrado');
    process.exit(1);
  }

  const hashedPassword = await argon2.hash('nextquest', { type: argon2.argon2id });

  const newUser = await prisma.user.create({
    data: {
      email: 'mathias.paulenko@outlook.com',
      password: hashedPassword,
      settings: {
        create: existingUser.settings ? {
          theme: existingUser.settings.theme || 'dark',
          avoidedGenres: existingUser.settings.avoidedGenres || '',
          onboardingCompleted: existingUser.settings.onboardingCompleted || true,
        } : {
          theme: 'dark',
          avoidedGenres: '',
          onboardingCompleted: true,
        },
      },
    },
  });

  console.log(`Usuario creado: ${newUser.id} (${newUser.email})`);

  let count = 0;
  for (const entry of existingUser.library) {
    await prisma.libraryEntry.create({
      data: {
        userId: newUser.id,
        gameId: entry.gameId,
        status: entry.status,
        priority: entry.priority,
        hoursTotal: entry.hoursTotal,
        personalNote: entry.personalNote,
        steamDeck: entry.steamDeck,
        addedAt: entry.addedAt,
        stores: {
          create: entry.stores.map(s => ({
            storeCode: s.storeCode,
          })),
        },
      },
    });
    count++;
  }

  console.log(`Entradas de biblioteca copiadas: ${count}`);
  console.log(`Login: mathias.paulenko@outlook.com | Password: nextquest`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
