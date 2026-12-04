import { prisma } from '../../src/infrastructure/database/prisma/client';
export async function resetDatabase() {
  const url = new URL(process.env.DATABASE_URL || '');
  if (
    process.env.NODE_ENV !== 'test' ||
    url.pathname !== '/swmanager_test' ||
    !['localhost', '127.0.0.1', 'postgres-test'].includes(url.hostname)
  )
    throw new Error('Banco de teste inválido. Reset cancelado.');
  await prisma.$transaction([
    prisma.revokedToken.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.capture.deleteMany(),
    prisma.bountyHunter.deleteMany(),
    prisma.character.deleteMany(),
  ]);
}
