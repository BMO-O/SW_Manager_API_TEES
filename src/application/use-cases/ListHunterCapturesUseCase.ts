import { ICaptureRepository } from '../../domain/repositories/ICaptureRepository';
import { ICharacterRepository } from '../../domain/repositories/ICharacterRepository';
export class ListHunterCapturesUseCase {
  constructor(
    private readonly captures: ICaptureRepository,
    private readonly characters: ICharacterRepository,
  ) {}
  async execute(hunterId: string) {
    const captures = await this.captures.listByHunter(hunterId);
    return Promise.all(
      captures.map(async (capture) => ({
        ...capture,
        character: await this.characters.findById(capture.characterId),
      })),
    );
  }
}
