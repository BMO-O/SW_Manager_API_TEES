import { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from '../../../main/config/env';
import { AppError } from '../../../domain/errors/AppError';

export const applySecurityMiddlewares = (app: Express): void => {
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null },
      },
    }),
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new AppError('Origem não permitida pela política de CORS.', 403));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  // Zod rejects repeated query values; no mutation of Express 5 read-only req.query.
};
