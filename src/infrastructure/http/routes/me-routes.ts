import { Router } from 'express';
import { makeMeController } from '../../../main/factories/makeMeController';
import { makeAuthAdvancedController } from '../../../main/factories/makeAuthAdvancedController';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { validateRequest } from '../middlewares/validateRequest';
import { captureCharacterSchema, captureIdParamSchema } from '../schemas/capture-schemas';
const meRoutes = Router();
const meController = makeMeController();
const authController = makeAuthAdvancedController();
meRoutes.get('/', ensureAuthenticated, (req, res, next) => authController.me(req, res, next));
meRoutes.get('/personagens', ensureAuthenticated, meController.list);
meRoutes.post(
  '/personagens/capturar',
  ensureAuthenticated,
  validateRequest({ body: captureCharacterSchema }),
  meController.capture,
);
meRoutes.delete(
  '/personagens/:capturaId',
  ensureAuthenticated,
  validateRequest({ params: captureIdParamSchema }),
  meController.release,
);
export { meRoutes };
