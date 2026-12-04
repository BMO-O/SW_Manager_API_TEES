import { Express } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import helmet from 'helmet';
import { env } from './env';
import swaggerUi from 'swagger-ui-express';
export const setupSwagger = (app: Express): void => {
  const document = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, 'swagger-output.json'), 'utf8'),
  );
  app.get('/api/docs.json', (_req, res) => res.json(document));
  app.use(
    '/api/docs',
    helmet.contentSecurityPolicy({
      directives: {
        scriptSrc: ["'self'", "'unsafe-inline'"],
        upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
      },
    }),
    swaggerUi.serve,
    swaggerUi.setup(document, { swaggerOptions: { withCredentials: true } }),
  );
};
