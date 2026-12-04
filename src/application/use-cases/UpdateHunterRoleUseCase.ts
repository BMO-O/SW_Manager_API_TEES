import { BountyHunterRole } from '../../domain/entities/BountyHunter';
import { IBountyHunterRepository } from '../../domain/repositories/IBountyHunterRepository';
import { ResourceNotFoundError } from '../../domain/errors/ResourceNotFoundError';

interface UpdateHunterRoleRequest {
  hunterId: string;
  newRole: BountyHunterRole;
}

export class UpdateHunterRoleUseCase {
  constructor(private readonly hunterRepository: IBountyHunterRepository) {}

  async execute({ hunterId, newRole }: UpdateHunterRoleRequest) {
    const hunter = await this.hunterRepository.findById(hunterId);

    if (!hunter) {
      throw new ResourceNotFoundError('Caçador de recompensa não encontrado.');
    }

    hunter.updateRole(newRole);
    await this.hunterRepository.update(hunter);

    return hunter;
  }
}
