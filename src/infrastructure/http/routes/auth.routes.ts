import { Router } from 'express';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { authRateLimiter, registrationRateLimiter } from '../middlewares/rateLimiter';
import { makeAuthAdvancedController } from '../../../main/factories/makeAuthAdvancedController';

import { makeHunterController } from '../../../main/factories/makeHunterController';
import { validateRequest } from '../middlewares/validateRequest';
import { createHunterSchema, authenticateHunterSchema } from '../schemas/hunter-schemas';
const authRoutes = Router();
const hunter = makeHunterController();
authRoutes.post(
  '/register',
  registrationRateLimiter,
  validateRequest({ body: createHunterSchema }),
  hunter.register,
);
authRoutes.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: authenticateHunterSchema }),
  hunter.login,
);
const controller = makeAuthAdvancedController();

authRoutes.get('/me', ensureAuthenticated, (req, res, next) => {
  return controller.me(req, res, next);
});

authRoutes.post('/refresh-token', authRateLimiter, (req, res, next) => {
  return controller.refreshToken(req, res, next);
});

authRoutes.post('/logout', ensureAuthenticated, (req, res, next) => {
  return controller.logout(req, res, next);
});

export { authRoutes };
