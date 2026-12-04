import { ICaptureRepository } from '../../domain/repositories/ICaptureRepository';
import { ResourceNotFoundError } from '../../domain/errors/ResourceNotFoundError';
import { AppError } from '../../domain/errors/AppError';

interface ReleaseCharacterRequest {
  captureId: string;
  currentHunterId: string;
  currentHunterRole: 'USER' | 'ADMIN';
}

export class ReleaseCharacterUseCase {
  constructor(private readonly captureRepository: ICaptureRepository) {}

  async execute({ captureId, currentHunterId, currentHunterRole }: ReleaseCharacterRequest) {
    const capture = await this.captureRepository.findById(captureId);
    if (!capture) {
      throw new ResourceNotFoundError('Captura não encontrada.');
    }

    if (currentHunterRole === 'USER' && capture.hunterId !== currentHunterId) {
      throw new AppError(
        'Você não tem permissão para entregar o personagem de outro caçador.',
        403,
      );
    }

    await this.captureRepository.delete(captureId);
  }
}
