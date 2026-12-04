import { ICaptureRepository } from '../../domain/repositories/ICaptureRepository';
import { ICharacterRepository } from '../../domain/repositories/ICharacterRepository';
import { ICharacterExternalGateway } from '../../domain/gateways/ICharacterExternalGateway';
import {
  Character,
  CharacterRace,
  CharacterClass,
  CharacterAlliance,
} from '../../domain/entities/Character';
import { ResourceNotFoundError } from '../../domain/errors/ResourceNotFoundError';
import { AppError } from '../../domain/errors/AppError';

interface CaptureCharacterRequest {
  hunterId: string;
  characterId?: string;
  nome?: string;
}
export class CaptureCharacterUseCase {
  constructor(
    private readonly captureRepository: ICaptureRepository,
    private readonly characterRepository: ICharacterRepository,
    private readonly gateway?: ICharacterExternalGateway,
  ) {}

  async execute({ hunterId, characterId, nome }: CaptureCharacterRequest) {
    if (Boolean(characterId) === Boolean(nome))
      throw new AppError('Informe characterId ou nome (apenas um).', 400);
    if ((await this.captureRepository.listByHunter(hunterId)).length >= 6) {
      throw new AppError('Limite de 6 capturas simultâneas atingido.', 409);
    }
    let character = characterId ? await this.characterRepository.findById(characterId) : null;
    if (!character && nome) {
      const normalize = (value: string) => value.trim().toLowerCase();
      character =
        (await this.characterRepository.findAll()).find(
          (c) => normalize(c.nome) === normalize(nome),
        ) ?? null;
      if (!character && this.gateway) {
        const details = await this.gateway.findByName(nome);
        if (!details) throw new ResourceNotFoundError('Personagem não encontrado na SWAPI.');
        if (normalize(details.name) !== normalize(nome))
          throw new AppError('Informe o nome completo retornado pela pesquisa SWAPI.', 400);
        const id = `swapi-${details.externalId ?? normalize(details.name).replace(/[^a-z0-9]+/g, '-')}`;
        const races: Record<string, CharacterRace> = {
          human: CharacterRace.HUMANO,
          wookiee: CharacterRace.WOOKIEE,
          droid: CharacterRace.DROIDE,
          twilek: CharacterRace.TWILEK,
          togruta: CharacterRace.TOGRUTA,
          zabrak: CharacterRace.ZABRAK,
          rodian: CharacterRace.RODIANO,
        };
        character = await this.characterRepository.findById(id);
        if (!character) {
          character = new Character({
            id,
            nome: details.name,
            raca:
              races[(details.species ?? '').toLowerCase().replace(/[^a-z]/g, '')] ??
              CharacterRace.DESCONHECIDA,
            classes: [CharacterClass.DESCONHECIDO],
            aliancas: [CharacterAlliance.DESCONHECIDA],
            planetaNatal: details.homeworld ?? 'Desconhecido',
            externalData: details,
          });
          try {
            await this.characterRepository.create(character);
          } catch (error) {
            const existing =
              (await this.characterRepository.findById(id)) ??
              (await this.characterRepository.findAll()).find(
                (c) => normalize(c.nome) === normalize(details.name),
              );
            if (!existing) throw error;
            character = existing;
          }
        }
      }
    }
    if (!character) throw new ResourceNotFoundError('Personagem não encontrado.');
    if (await this.captureRepository.findByCharacter(character.id))
      throw new AppError('Personagem já capturado.', 409);
    return this.captureRepository.create({ hunterId, characterId: character.id });
  }
}
