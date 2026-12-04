import { PrismaCaptureRepository } from '../../infrastructure/database/prisma/repositories/PrismaCaptureRepository';
import { PrismaCharacterRepository } from '../../infrastructure/database/prisma/prisma-character-repository';
import { CaptureCharacterUseCase } from '../../application/use-cases/CaptureCharacterUseCase';
import { ReleaseCharacterUseCase } from '../../application/use-cases/ReleaseCharacterUseCase';
import { MeController } from '../../infrastructure/http/controllers/MeController';

import { ListHunterCapturesUseCase } from '../../application/use-cases/ListHunterCapturesUseCase';
import { SwapiAxiosGateway } from '../../infrastructure/gateways/SwapiAxiosGateway';
import { InMemoryCharacterExternalGateway } from '../../infrastructure/gateways/InMemoryCharacterExternalGateway';
import { env } from '../config/env';

const captureRepository = new PrismaCaptureRepository();
const characterRepository = new PrismaCharacterRepository();

export function makeMeController(): MeController {
  return new MeController(
    new CaptureCharacterUseCase(
      captureRepository,
      characterRepository,
      env.USE_EXTERNAL_API ? new SwapiAxiosGateway() : new InMemoryCharacterExternalGateway(),
    ),
    new ReleaseCharacterUseCase(captureRepository),
    new ListHunterCapturesUseCase(captureRepository, characterRepository),
  );
}
