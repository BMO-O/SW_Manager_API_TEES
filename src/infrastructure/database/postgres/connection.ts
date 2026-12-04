import { Pool } from 'pg';
import { logger } from '../../observability/logger';

export const postgresPool = new Pool({ connectionString: process.env.DATABASE_URL });
postgresPool.on('connect', () => logger.info('postgres_connected'));
postgresPool.on('error', (err) => logger.error({ name: err.name }, 'postgres_pool_error'));
