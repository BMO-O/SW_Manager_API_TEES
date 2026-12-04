import { Router } from 'express';
import { prisma } from '../../database/prisma/client';

const healthRoutes = Router();
healthRoutes.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: 'connected',
    });
  } catch {
    return res
      .status(503)
      .json({ status: 'unhealthy', timestamp: new Date().toISOString(), database: 'disconnected' });
  }
});
export { healthRoutes };
