import { app } from './app';
import { env } from './config/env';
import { prisma } from '../infrastructure/database/prisma/client';
import { logger } from '../infrastructure/observability/logger';
async function start() {
  await prisma.$connect();
  const server = app.listen(env.PORT, '0.0.0.0', () =>
    logger.info({ port: env.PORT }, 'server_started'),
  );
  let stopping = false;
  const shutdown = (signal: string) => {
    if (stopping) return;
    stopping = true;
    logger.info({ signal }, 'shutdown_started');
    const deadline = setTimeout(() => process.exit(1), 10000);
    deadline.unref();
    server.close(async (error) => {
      try {
        await prisma.$disconnect();
        clearTimeout(deadline);
        process.exit(error ? 1 : 0);
      } catch {
        process.exit(1);
      }
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  server.on('error', (error) => {
    logger.error({ name: error.name }, 'server_error');
    shutdown('server_error');
  });
}
start().catch(async (error) => {
  logger.error({ name: error.name }, 'startup_error');
  await prisma.$disconnect();
  process.exit(1);
});
