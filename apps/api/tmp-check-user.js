require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const argon2 = require('argon2');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'mathias.paulenko@outlook.com' },
    include: { library: true },
  });

  if (!user) {
    console.log('Usuario NO ENCONTRADO');
    const allUsers = await prisma.user.findMany();
    console.log('Usuarios en BD:', allUsers.map(u => u.email));
    return;
  }

  console.log('Usuario ID:', user.id);
  console.log('Email:', user.email);
  console.log('Hash:', user.password.substring(0, 60) + '...');
  console.log('Library entries:', user.library.length);

  const valid = await argon2.verify(user.password, 'nextquest');
  console.log('Password "nextquest" valido:', valid);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  prisma.$disconnect();
});
