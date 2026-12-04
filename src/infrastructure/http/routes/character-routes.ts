import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { ensureRole } from '../middlewares/ensureRole';
import { Router } from 'express';
import { makeCharacterController } from '../../../main/factories/makeCharacterController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createCharacterSchema,
  updateCharacterSchema,
  characterIdParamSchema,
  evolveCharacterClassSchema,
  listCharactersQuerySchema,
  searchExternalCharacterQuerySchema,
} from '../schemas/character-schemas';

const characterRoutes = Router();
const characterController = makeCharacterController();

characterRoutes.get('/stats', characterController.getStats);

characterRoutes.get(
  '/swapi/search',
  validateRequest({ query: searchExternalCharacterQuerySchema }),
  characterController.searchExternal,
);

characterRoutes.get(
  '/',
  validateRequest({ query: listCharactersQuerySchema }),
  characterController.list,
);

characterRoutes.get(
  '/:id',
  validateRequest({ params: characterIdParamSchema }),
  characterController.getById,
);

characterRoutes.post(
  '/',
  ensureAuthenticated,
  ensureRole(['ADMIN']),
  validateRequest({ body: createCharacterSchema }),
  characterController.create,
);

characterRoutes.put(
  '/:id',
  ensureAuthenticated,
  ensureRole(['ADMIN']),
  validateRequest({ params: characterIdParamSchema, body: updateCharacterSchema }),
  characterController.update,
);

characterRoutes.patch(
  '/:id/evolve',
  ensureAuthenticated,
  ensureRole(['ADMIN']),
  validateRequest({ params: characterIdParamSchema, body: evolveCharacterClassSchema }),
  characterController.evolveClass,
);

characterRoutes.delete(
  '/:id',
  ensureAuthenticated,
  ensureRole(['ADMIN']),
  validateRequest({ params: characterIdParamSchema }),
  characterController.delete,
);

export { characterRoutes };
