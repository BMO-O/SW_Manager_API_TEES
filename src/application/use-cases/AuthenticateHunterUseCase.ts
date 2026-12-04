import { sign } from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { IBountyHunterRepository } from '../../domain/repositories/IBountyHunterRepository';
import { ITokenRepository } from '../../domain/repositories/ITokenRepository';
import { IHashProvider } from '../../domain/providers/IHashProvider';
import { AppError } from '../../domain/errors/AppError';
import { env } from '../../main/config/env';

interface AuthenticateHunterRequest {
  email: string;
  senha: string;
}

interface AuthenticateHunterResponse {
  hunter: {
    id: string;
    nome: string;
    email: string;
    role: 'USER' | 'ADMIN';
  };
  token: string;
  refreshToken: string;
}

export class AuthenticateHunterUseCase {
  constructor(
    private readonly hunterRepository: IBountyHunterRepository,
    private readonly hashProvider: IHashProvider,
    private readonly tokenRepository: ITokenRepository,
  ) {}

  async execute({ email, senha }: AuthenticateHunterRequest): Promise<AuthenticateHunterResponse> {
    const hunter = await this.hunterRepository.findByEmail(email.trim().toLowerCase());

    if (!hunter || !hunter.senhaHash) {
      throw new AppError('Credenciais inválidas.', 401);
    }

    const senhaValida = await this.hashProvider.compareHash(senha, hunter.senhaHash);

    if (!senhaValida) {
      throw new AppError('Credenciais inválidas.', 401);
    }

    const token = sign({ role: hunter.role }, env.JWT_SECRET, {
      subject: hunter.id,
      expiresIn: env.JWT_EXPIRES_IN,
      jwtid: randomUUID(),
      algorithm: 'HS256',
    });

    const refreshToken = randomUUID();
    const expiresInDays = 7;
    const expiresDate = new Date();
    expiresDate.setDate(expiresDate.getDate() + expiresInDays);

    await this.tokenRepository.createRefreshToken(hunter.id, refreshToken, expiresDate);

    return {
      hunter: {
        id: hunter.id,
        nome: hunter.nome,
        email: hunter.email,
        role: hunter.role,
      },
      token,
      refreshToken,
    };
  }
}
