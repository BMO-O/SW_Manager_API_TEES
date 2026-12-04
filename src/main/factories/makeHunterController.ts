import { PrismaBountyHunterRepository } from '../../infrastructure/database/prisma/repositories/PrismaBountyHunterRepository';
import { PrismaTokenRepository } from '../../infrastructure/database/prisma/repositories/PrismaTokenRepository';
import { BcryptHashProvider } from '../../infrastructure/http/providers/BcryptHashProvider';
import { CreateHunterUseCase } from '../../application/use-cases/CreateHunterUseCase';
import { AuthenticateHunterUseCase } from '../../application/use-cases/AuthenticateHunterUseCase';
import { UpdateHunterRoleUseCase } from '../../application/use-cases/UpdateHunterRoleUseCase';
import { HunterController } from '../../infrastructure/http/controllers/HunterController';

const hunterRepository = new PrismaBountyHunterRepository();
const tokenRepository = new PrismaTokenRepository();
const hashProvider = new BcryptHashProvider();

export function makeHunterController(): HunterController {
  return new HunterController(
    new CreateHunterUseCase(hunterRepository, hashProvider),
    new AuthenticateHunterUseCase(hunterRepository, hashProvider, tokenRepository),
    new UpdateHunterRoleUseCase(hunterRepository),
  );
}
