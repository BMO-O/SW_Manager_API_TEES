import { AppError } from '../../../domain/errors/AppError';
import { ListHunterCapturesUseCase } from '../../../application/use-cases/ListHunterCapturesUseCase';
import { Request, Response, NextFunction } from 'express';
import { CaptureCharacterUseCase } from '../../../application/use-cases/CaptureCharacterUseCase';
import { ReleaseCharacterUseCase } from '../../../application/use-cases/ReleaseCharacterUseCase';

export class MeController {
  constructor(
    private readonly captureCharacterUseCase: CaptureCharacterUseCase,
    private readonly releaseCharacterUseCase: ReleaseCharacterUseCase,
    private readonly listHunterCapturesUseCase: ListHunterCapturesUseCase,
  ) {}

  list = async (req: Request, res: Response) =>
    res.json({ data: await this.listHunterCapturesUseCase.execute(req.user!.id) });
  listForHunter = async (req: Request, res: Response) => {
    const { id } = res.locals.validatedParams as { id: string };
    if (req.user!.id !== id && req.user!.role !== 'ADMIN')
      throw new AppError('Acesso não autorizado.', 403);
    return res.json({ data: await this.listHunterCapturesUseCase.execute(id) });
  };
  captureForHunter = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = res.locals.validatedParams as { id: string };
    if (req.user!.id !== id)
      throw new AppError('A captura deve pertencer ao caçador autenticado.', 403);
    return this.capture(req, res, next);
  };

  capture = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hunterId = req.user!.id;
      const { characterId, nome } = req.body;

      const capture = await this.captureCharacterUseCase.execute({ hunterId, characterId, nome });

      return res.status(201).json({
        message: 'Personagem capturado com sucesso!',
        data: capture,
      });
    } catch (error) {
      next(error);
    }
  };

  release = async (req: Request<{ capturaId: string }>, res: Response, next: NextFunction) => {
    try {
      const currentHunterId = req.user!.id;
      const currentHunterRole = req.user!.role;
      const { capturaId } = res.locals.validatedParams as { capturaId: string };

      await this.releaseCharacterUseCase.execute({
        captureId: capturaId,
        currentHunterId,
        currentHunterRole,
      });

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
