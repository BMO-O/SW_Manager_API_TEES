import { BountyHunter } from '../entities/BountyHunter';

export interface IBountyHunterRepository {
  findById(id: string): Promise<BountyHunter | null>;
  findByEmail(email: string): Promise<BountyHunter | null>;
  create(bountyHunter: BountyHunter): Promise<void>;
  update(bountyHunter: BountyHunter): Promise<void>;
}
