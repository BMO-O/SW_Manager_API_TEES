import { Request, Response, NextFunction } from 'express';
import { CreateHunterUseCase } from '../../../application/use-cases/CreateHunterUseCase';
import { AuthenticateHunterUseCase } from '../../../application/use-cases/AuthenticateHunterUseCase';
import { UpdateHunterRoleUseCase } from '../../../application/use-cases/UpdateHunterRoleUseCase';

export class HunterController {
  constructor(
    private createHunterUseCase: CreateHunterUseCase,
    private authenticateHunterUseCase: AuthenticateHunterUseCase,
    private updateHunterRoleUseCase: UpdateHunterRoleUseCase,
  ) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hunter = await this.createHunterUseCase.execute(req.body);
      return res.status(201).json({
        message: 'Caçador cadastrado com sucesso!',
        data: hunter.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.authenticateHunterUseCase.execute(req.body);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        data: {
          hunter: result.hunter,
          token: result.token,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  updateRole = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
      const hunter = await this.updateHunterRoleUseCase.execute({
        hunterId: (res.locals.validatedParams as { id: string }).id,
        newRole: req.body.role,
      });

      return res.status(200).json({
        message: 'Papel atualizado com sucesso!',
        data: hunter.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  };
}
