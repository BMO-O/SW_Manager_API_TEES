import { randomUUID } from 'node:crypto';
import { ICaptureRepository } from '../../src/domain/repositories/ICaptureRepository';
import { Capture } from '../../src/domain/entities/Capture';
import { AppError } from '../../src/domain/errors/AppError';
export class InMemoryCaptureRepository implements ICaptureRepository {
  private items = new Map<string, Capture>();
  async findById(id: string) {
    return this.items.get(id) ?? null;
  }
  async findByHunterAndCharacter(hunterId: string, characterId: string) {
    return (
      [...this.items.values()].find(
        (c) => c.hunterId === hunterId && c.characterId === characterId,
      ) ?? null
    );
  }
  async findByCharacter(characterId: string) {
    return [...this.items.values()].find((c) => c.characterId === characterId) ?? null;
  }
  async listByHunter(hunterId: string) {
    return [...this.items.values()].filter((c) => c.hunterId === hunterId);
  }
  async create(data: { hunterId: string; characterId: string }) {
    // Synchronous check and insert, matching the atomic repository contract.
    const items = [...this.items.values()];
    if (
      items.filter((c) => c.hunterId === data.hunterId).length >= 6 ||
      items.some((c) => c.characterId === data.characterId)
    )
      throw new AppError('Captura indisponível.', 409);
    const capture = new Capture({ ...data, id: randomUUID() });
    this.items.set(capture.id, capture);
    return capture;
  }
  async delete(id: string) {
    this.items.delete(id);
  }
}
