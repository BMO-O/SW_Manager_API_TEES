import { z } from 'zod';
import { Router } from 'express';
import { makeHunterController } from '../../../main/factories/makeHunterController';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { ensureRole } from '../middlewares/ensureRole';
import { authRateLimiter, registrationRateLimiter } from '../middlewares/rateLimiter';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createHunterSchema,
  authenticateHunterSchema,
  updateHunterRoleSchema,
} from '../schemas/hunter-schemas';

import { makeMeController } from '../../../main/factories/makeMeController';
import { captureCharacterSchema } from '../schemas/capture-schemas';
const hunterRoutes = Router();
const meController = makeMeController();
const hunterIdSchema = z.object({ id: z.string().trim().min(1) });
hunterRoutes.post(
  '/',
  registrationRateLimiter,
  validateRequest({ body: createHunterSchema }),
  makeHunterController().register,
);
hunterRoutes.post(
  '/:id/captures',
  ensureAuthenticated,
  validateRequest({ params: hunterIdSchema, body: captureCharacterSchema }),
  meController.captureForHunter,
);
hunterRoutes.get(
  '/:id/team',
  ensureAuthenticated,
  validateRequest({ params: hunterIdSchema }),
  meController.listForHunter,
);
const hunterController = makeHunterController();

hunterRoutes.post(
  '/register',
  registrationRateLimiter,
  validateRequest({ body: createHunterSchema }),

  hunterController.register,
);

hunterRoutes.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: authenticateHunterSchema }),

  hunterController.login,
);

hunterRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  ensureRole(['ADMIN']),
  validateRequest({
    body: updateHunterRoleSchema,
    params: z.object({ id: z.string().trim().min(1) }),
  }),

  hunterController.updateRole,
);

export { hunterRoutes };
