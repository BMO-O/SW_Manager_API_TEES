import { sign } from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { ITokenRepository } from '../../domain/repositories/ITokenRepository';
import { IBountyHunterRepository } from '../../domain/repositories/IBountyHunterRepository';
import { AppError } from '../../domain/errors/AppError';
import { env } from '../../main/config/env';

interface RefreshTokenRequest {
  refreshToken: string;
}

interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(
    private readonly tokenRepository: ITokenRepository,
    private readonly hunterRepository: IBountyHunterRepository,
  ) {}

  async execute({ refreshToken }: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    const storedToken = await this.tokenRepository.findRefreshToken(refreshToken);

    if (!storedToken) {
      throw new AppError('Refresh Token inválido.', 401);
    }

    if (new Date() >= storedToken.expiresIn) {
      await this.tokenRepository.deleteRefreshToken(refreshToken);
      throw new AppError('Refresh Token expirado. Faça login novamente.', 401);
    }

    const hunter = await this.hunterRepository.findById(storedToken.hunterId);
    if (!hunter) {
      throw new AppError('Caçador de recompensa não encontrado.', 401);
    }

    const newToken = sign({ role: hunter.role }, env.JWT_SECRET, {
      subject: hunter.id,
      expiresIn: env.JWT_EXPIRES_IN,
      jwtid: randomUUID(),
      algorithm: 'HS256',
    });

    const newRefreshTokenString = randomUUID();
    const expiresInDays = 7;
    const expiresDate = new Date();
    expiresDate.setDate(expiresDate.getDate() + expiresInDays);

    if (
      !(await this.tokenRepository.rotateRefreshToken(
        refreshToken,
        hunter.id,
        newRefreshTokenString,
        expiresDate,
      ))
    ) {
      throw new AppError('Refresh Token inválido ou já utilizado.', 401);
    }

    return {
      token: newToken,
      refreshToken: newRefreshTokenString,
    };
  }
}
