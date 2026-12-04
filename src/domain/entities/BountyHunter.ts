import { AppError } from '../errors/AppError';

export type BountyHunterRole = 'USER' | 'ADMIN';

export interface BountyHunterProps {
  id: string;
  nome: string;
  idade: number;
  email: string;
  senhaHash?: string | null;
  role?: BountyHunterRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BountyHunterPublicProps {
  id: string;
  nome: string;
  idade: number;
  email: string;
  role: BountyHunterRole;
  createdAt: Date;
  updatedAt: Date;
}

export class BountyHunter {
  public readonly id: string;
  public readonly nome: string;
  public readonly idade: number;
  public readonly email: string;
  public readonly senhaHash: string | null;
  public role: BountyHunterRole;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(props: BountyHunterProps) {
    if (!props.id || props.id.trim() === '') {
      throw new AppError('O caçador de recompensa deve ter um ID definido!');
    }
    if (!props.nome || props.nome.trim() === '') {
      throw new AppError('O caçador de recompensa deve ter um nome!');
    }
    if (!Number.isInteger(props.idade) || props.idade <= 0) {
      throw new AppError('A idade deve ser um número inteiro maior que zero.');
    }
    if (!props.email || props.email.trim() === '') {
      throw new AppError('O e-mail deve ser definido!');
    }

    this.id = props.id.trim();
    this.nome = props.nome.trim();
    this.idade = props.idade;
    this.email = props.email.trim().toLowerCase();
    this.senhaHash = props.senhaHash ?? null;
    this.role = props.role ?? 'USER';
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? this.createdAt;
  }

  updateRole(newRole: BountyHunterRole): void {
    this.role = newRole;
    this.updatedAt = new Date();
  }

  toJSON(): BountyHunterPublicProps {
    return {
      id: this.id,
      nome: this.nome,
      idade: this.idade,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
