import { z } from 'zod';
import { Router } from 'express';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { makeCharacterController } from '../../../main/factories/makeCharacterController';
import { validateRequest } from '../middlewares/validateRequest';
import { searchExternalCharacterQuerySchema } from '../schemas/character-schemas';
const swapiRoutes = Router();
const controller = makeCharacterController();
swapiRoutes.get(
  '/search',
  ensureAuthenticated,
  validateRequest({ query: searchExternalCharacterQuerySchema }),
  controller.searchExternal,
);
swapiRoutes.get(
  '/characters/:id',
  ensureAuthenticated,
  validateRequest({ params: z.object({ id: z.string().regex(/^\d+$/) }) }),
  controller.searchExternalById,
);
export { swapiRoutes };
