import { Capture } from '../entities/Capture';

export interface ICaptureRepository {
  findById(id: string): Promise<Capture | null>;
  findByHunterAndCharacter(hunterId: string, characterId: string): Promise<Capture | null>;
  findByCharacter(characterId: string): Promise<Capture | null>;
  listByHunter(hunterId: string): Promise<Capture[]>;
  create(data: { hunterId: string; characterId: string }): Promise<Capture>;
  delete(id: string): Promise<void>;
}
