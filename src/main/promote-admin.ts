import 'dotenv/config';
import { logger } from '../infrastructure/observability/logger';
import { prisma } from '../infrastructure/database/prisma/client';
async function main() {
  const id = process.argv[2];
  if (!id) throw new Error('Uso: npm run admin:promote -- ID_DO_CACADOR');
  await prisma.bountyHunter.update({ where: { id }, data: { role: 'ADMIN' } });
  logger.info('Caçador promovido para ADMIN.');
}
main()
  .catch((error) => {
    logger.error({ name: error.name }, 'admin_promotion_error');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
