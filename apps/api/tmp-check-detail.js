require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const game = await prisma.game.findFirst({
    where: { title: { contains: 'PayDay' } },
    select: { id: true, title: true, externalSource: true, externalId: true }
  });
  console.log('Game:', game);
  await prisma['$disconnect']();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
