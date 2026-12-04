import { IBountyHunterRepository } from '../../src/domain/repositories/IBountyHunterRepository';
import { BountyHunter } from '../../src/domain/entities/BountyHunter';
export class InMemoryHunterRepository implements IBountyHunterRepository {
  private items = new Map<string, BountyHunter>();
  async findById(id: string) {
    return this.items.get(id) ?? null;
  }
  async findByEmail(email: string) {
    return [...this.items.values()].find((h) => h.email === email) ?? null;
  }
  async findAll() {
    return [...this.items.values()];
  }
  async create(hunter: BountyHunter) {
    this.items.set(hunter.id, hunter);
  }
  async update(hunter: BountyHunter) {
    this.items.set(hunter.id, hunter);
  }
}
