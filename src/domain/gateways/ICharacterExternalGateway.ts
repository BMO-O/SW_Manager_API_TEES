export interface ExternalCharacterDetails {
  name: string;
  externalId?: string;
  homeworld?: string;
  species?: string;
  heightCm: number | null;
  massKg: number | null;
  hairColor: string | null;
  eyeColor: string | null;
  birthYear: string | null;
  gender: string | null;
  filmsCount: number;
}

export interface ICharacterExternalGateway {
  findById(id: string): Promise<ExternalCharacterDetails | null>;
  findByName(name: string): Promise<ExternalCharacterDetails | null>;
}
