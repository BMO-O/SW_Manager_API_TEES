import { randomUUID } from 'node:crypto';
import { BountyHunter } from '../../domain/entities/BountyHunter';
import { IBountyHunterRepository } from '../../domain/repositories/IBountyHunterRepository';
import { IHashProvider } from '../../domain/providers/IHashProvider';
import { ResourceAlreadyExistsError } from '../../domain/errors/ResourceAlreadyExistsError';

interface CreateHunterRequest {
  id?: string;
  nome: string;
  idade: number;
  email: string;
  senha: string;
  role?: string;
}

export class CreateHunterUseCase {
  constructor(
    private readonly hunterRepository: IBountyHunterRepository,
    private readonly hashProvider: IHashProvider,
  ) {}

  async execute(data: CreateHunterRequest): Promise<BountyHunter> {
    const id = data.id ?? randomUUID();
    const existingById = await this.hunterRepository.findById(id);
    if (existingById) {
      throw new ResourceAlreadyExistsError(`Já existe um caçador cadastrado com o ID "${id}".`);
    }

    const existingByEmail = await this.hunterRepository.findByEmail(
      data.email.trim().toLowerCase(),
    );
    if (existingByEmail) {
      throw new ResourceAlreadyExistsError('Já existe um caçador cadastrado com este e-mail.');
    }

    const senhaHash = await this.hashProvider.generateHash(data.senha);

    const hunter = new BountyHunter({
      id,
      nome: data.nome,
      idade: data.idade,
      email: data.email,
      senhaHash,
      role: 'USER',
    });

    await this.hunterRepository.create(hunter);
    return hunter;
  }
}
