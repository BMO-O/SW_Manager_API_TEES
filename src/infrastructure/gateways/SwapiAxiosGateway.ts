import axios from 'axios';
import { env } from '../../main/config/env';
import { AppError } from '../../domain/errors/AppError';
import {
  ICharacterExternalGateway,
  ExternalCharacterDetails,
} from '../../domain/gateways/ICharacterExternalGateway';
interface SwapiPersonRaw {
  name: string;
  url?: string;
  homeworld?: string;
  species?: string[];
  height: string;
  mass: string;
  hair_color: string;
  eye_color: string;
  birth_year: string;
  gender: string;
  films: string[];
}
interface SwapiSearchResponse {
  count: number;
  results: SwapiPersonRaw[];
}
export class SwapiAxiosGateway implements ICharacterExternalGateway {
  private readonly baseUrl = `${env.SWAPI_BASE_URL.replace(/\/$/, '')}/people/`;
  private async fetchName(url?: string): Promise<string | undefined> {
    if (!url) return undefined;
    try {
      const base = new URL(this.baseUrl);
      const target = new URL(url);
      if (
        target.hostname !== base.hostname ||
        target.username ||
        target.password ||
        !/^\/api\/(planets|species)\/\d+\/?$/.test(target.pathname)
      )
        return undefined;
      target.protocol = base.protocol;
      target.port = base.port;
      const detail = await axios.get<{ name: string }>(target.toString(), {
        timeout: 3000,
        maxRedirects: 0,
      });
      return detail.data.name;
    } catch {
      return undefined;
    }
  }
  private async mapPerson(raw: SwapiPersonRaw): Promise<ExternalCharacterDetails> {
    const [homeworld, species] = await Promise.all([
      this.fetchName(raw.homeworld),
      this.fetchName(raw.species?.[0]),
    ]);
    const externalId = raw.url?.match(/people\/(\d+)/)?.[1];
    const numeric = (value: string) => {
      if (!value || value === 'unknown') return null;
      const n = Number(value.replace(/,/g, ''));
      return Number.isFinite(n) ? n : null;
    };
    return {
      name: raw.name,
      ...(externalId ? { externalId } : {}),
      ...(homeworld ? { homeworld } : {}),
      ...(species ? { species } : {}),
      heightCm: numeric(raw.height),
      massKg: numeric(raw.mass),
      hairColor: raw.hair_color ?? null,
      eyeColor: raw.eye_color ?? null,
      birthYear: raw.birth_year ?? null,
      gender: raw.gender ?? null,
      filmsCount: Array.isArray(raw.films) ? raw.films.length : 0,
    };
  }
  private unavailable() {
    return new AppError(
      'O serviço externo da SWAPI está temporariamente indisponível. Tente novamente mais tarde.',
      503,
    );
  }
  async findByName(name: string): Promise<ExternalCharacterDetails | null> {
    try {
      const response = await axios.get<SwapiSearchResponse>(this.baseUrl, {
        params: { search: name },
        timeout: 3000,
        maxRedirects: 0,
      });
      const results = response.data?.results;
      if (!Array.isArray(results) || !results.length) return null;
      const raw =
        results.find((item) => item.name.toLowerCase() === name.trim().toLowerCase()) ?? results[0];
      return await this.mapPerson(raw);
    } catch {
      throw this.unavailable();
    }
  }
  async findById(id: string): Promise<ExternalCharacterDetails | null> {
    if (!/^\d+$/.test(id)) return null;
    try {
      const response = await axios.get<SwapiPersonRaw>(`${this.baseUrl}${id}/`, {
        timeout: 3000,
        maxRedirects: 0,
      });
      return await this.mapPerson(response.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) return null;
      throw this.unavailable();
    }
  }
}
