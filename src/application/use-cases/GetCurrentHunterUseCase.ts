import { IBountyHunterRepository } from '../../domain/repositories/IBountyHunterRepository';
import { ResourceNotFoundError } from '../../domain/errors/ResourceNotFoundError';
import { BountyHunterPublicProps } from '../../domain/entities/BountyHunter';

export class GetCurrentHunterUseCase {
  constructor(private readonly hunterRepository: IBountyHunterRepository) {}

  async execute(hunterId: string): Promise<BountyHunterPublicProps> {
    const hunter = await this.hunterRepository.findById(hunterId);

    if (!hunter) {
      throw new ResourceNotFoundError('Caçador de recompensa não encontrado.');
    }

    return hunter.toJSON();
  }
}
