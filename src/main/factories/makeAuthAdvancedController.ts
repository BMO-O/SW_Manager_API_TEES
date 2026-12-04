import { PrismaBountyHunterRepository } from '../../infrastructure/database/prisma/repositories/PrismaBountyHunterRepository';
import { PrismaTokenRepository } from '../../infrastructure/database/prisma/repositories/PrismaTokenRepository';
import { GetCurrentHunterUseCase } from '../../application/use-cases/GetCurrentHunterUseCase';
import { RefreshTokenUseCase } from '../../application/use-cases/RefreshTokenUseCase';
import { AuthAdvancedController } from '../../infrastructure/http/controllers/AuthAdvancedController';

const hunterRepository = new PrismaBountyHunterRepository();
const tokenRepository = new PrismaTokenRepository();

export const makeAuthAdvancedController = (): AuthAdvancedController => {
  const getCurrentHunterUseCase = new GetCurrentHunterUseCase(hunterRepository);
  const refreshTokenUseCase = new RefreshTokenUseCase(tokenRepository, hunterRepository);

  return new AuthAdvancedController(getCurrentHunterUseCase, refreshTokenUseCase, tokenRepository);
};
