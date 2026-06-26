import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

const TARGET_EMAIL = 'mathias.paulenko@outlook.com';

async function main() {
  const seedUser = await prisma.user.findUnique({
    where: { email: 'seed@nextquest.com' },
    include: { libraryEntries: { include: { stores: true } } },
  });

  if (!seedUser) {
    console.error('Seed user not found');
    process.exit(1);
  }

  const targetUser = await prisma.user.findUnique({
    where: { email: TARGET_EMAIL },
  });

  if (!targetUser) {
    console.error(`Target user ${TARGET_EMAIL} not found. Register first.`);
    process.exit(1);
  }

  // Delete any existing library entries for target user to avoid duplicates
  await prisma.libraryEntry.deleteMany({ where: { userId: targetUser.id } });

  let transferred = 0;
  for (const entry of seedUser.libraryEntries) {
    await prisma.libraryEntry.create({
      data: {
        userId: targetUser.id,
        gameId: entry.gameId,
        status: entry.status,
        userRating: entry.userRating,
        hoursPlayed: entry.hoursPlayed,
        hoursTotal: entry.hoursTotal,
        priority: entry.priority,
        notes: entry.notes,
        addedAt: entry.addedAt,
        updatedAt: entry.updatedAt,
        stores: {
          create: entry.stores.map((s: any) => ({
            storeCode: s.storeCode,
            platformCode: s.platformCode,
            acquiredAt: s.acquiredAt,
          })),
        },
      },
    });
    transferred++;
  }

  // Optionally delete seed user and its settings
  await prisma.libraryEntry.deleteMany({ where: { userId: seedUser.id } });
  await prisma.userSettings.deleteMany({ where: { userId: seedUser.id } });
  await prisma.user.delete({ where: { id: seedUser.id } });

  console.log(`Transferred ${transferred} games to ${TARGET_EMAIL}`);
  console.log('Seed user deleted.');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
