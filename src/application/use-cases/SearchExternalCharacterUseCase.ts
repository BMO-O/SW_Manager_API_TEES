import {
  ICharacterExternalGateway,
  ExternalCharacterDetails,
} from '../../domain/gateways/ICharacterExternalGateway';
import { ResourceNotFoundError } from '../../domain/errors/ResourceNotFoundError';

export class SearchExternalCharacterUseCase {
  constructor(private characterExternalGateway: ICharacterExternalGateway) {}

  async executeById(id: string): Promise<ExternalCharacterDetails> {
    const result = await this.characterExternalGateway.findById(id);
    if (!result) throw new ResourceNotFoundError('Personagem não encontrado na SWAPI.');
    return result;
  }

  async execute(name: string): Promise<ExternalCharacterDetails> {
    const result = await this.characterExternalGateway.findByName(name);

    if (!result) {
      throw new ResourceNotFoundError(
        `Nenhum personagem encontrado na SWAPI com o nome "${name}".`,
      );
    }

    return result;
  }
}
