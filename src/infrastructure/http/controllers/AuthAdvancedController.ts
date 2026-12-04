import { env } from '../../../main/config/env';
import { Request, Response, NextFunction } from 'express';
import { GetCurrentHunterUseCase } from '../../../application/use-cases/GetCurrentHunterUseCase';
import { RefreshTokenUseCase } from '../../../application/use-cases/RefreshTokenUseCase';
import { ITokenRepository } from '../../../domain/repositories/ITokenRepository';
import { AppError } from '../../../domain/errors/AppError';

export class AuthAdvancedController {
  constructor(
    private readonly getCurrentHunterUseCase: GetCurrentHunterUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly tokenRepository: ITokenRepository,
  ) {}

  async me(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const hunterId = req.user!.id;
      const hunter = await this.getCurrentHunterUseCase.execute(hunterId);
      return res.status(200).json({ data: hunter });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const refreshTokenFromCookie: unknown = req.cookies?.refreshToken;

      if (typeof refreshTokenFromCookie !== 'string' || !refreshTokenFromCookie) {
        throw new AppError('Refresh Token não encontrado no cookie.', 401);
      }

      const result = await this.refreshTokenUseCase.execute({
        refreshToken: refreshTokenFromCookie,
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        data: {
          token: result.token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader) {
        const [, token] = authHeader.split(' ');
        await this.tokenRepository.invalidateToken(token, 900);
      }

      await this.tokenRepository.deleteRefreshTokenByHunterId(req.user!.id);
      res.clearCookie('refreshToken', {
        httpOnly: true,
        sameSite: 'strict',
        secure: env.NODE_ENV === 'production',
        path: '/',
      });
      return res.status(200).json({ message: 'Sessão encerrada com sucesso!' });
    } catch (error) {
      next(error);
    }
  }
}
