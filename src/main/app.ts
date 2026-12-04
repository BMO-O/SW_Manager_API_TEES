import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';
import { healthRoutes } from '../infrastructure/http/routes/health-routes';
import { sanitizeRequest } from '../infrastructure/http/middlewares/sanitizeRequest';
import { env } from './config/env';
import { logger } from '../infrastructure/observability/logger';
import { applySecurityMiddlewares } from '../infrastructure/http/middlewares/security';
import { apiRateLimiter } from '../infrastructure/http/middlewares/rateLimiter';
import { authRoutes } from '../infrastructure/http/routes/auth.routes';
import { hunterRoutes } from '../infrastructure/http/routes/hunter-routes';
import { meRoutes } from '../infrastructure/http/routes/me-routes';
import { swapiRoutes } from '../infrastructure/http/routes/swapi.routes';
import { characterRoutes } from '../infrastructure/http/routes/character-routes';
import { errorHandler } from '../infrastructure/http/middlewares/errorHandler';
import { setupSwagger } from './config/swagger';
const app = express();
app.set('trust proxy', env.TRUST_PROXY);
app.use(
  pinoHttp({
    logger,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
    autoLogging: { ignore: (req) => req.url?.split('?')[0] === '/health' },
    // Do not log raw URLs, headers, bodies or exception messages (may contain secrets).
    serializers: {
      req: (req) => ({ id: req.id, method: req.method }),
      res: (res) => ({ statusCode: res.statusCode }),
      err: (err) => ({ type: err.type ?? err.name }),
    },
  }),
);
applySecurityMiddlewares(app);
app.use(healthRoutes);
app.use('/api', apiRateLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());
app.use(sanitizeRequest);
setupSwagger(app);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hunters', hunterRoutes);
app.use('/api/v1/me', meRoutes);
app.use('/api/v1/swapi', swapiRoutes);
app.use('/api/v1/characters', characterRoutes);
app.use((_req, res) => res.status(404).json({ status: 'error', message: 'Rota não encontrada.' }));
app.use(errorHandler);
export { app };
