import { prisma } from '../client';
import { IBountyHunterRepository } from '../../../../domain/repositories/IBountyHunterRepository';
import { BountyHunter } from '../../../../domain/entities/BountyHunter';

export class PrismaBountyHunterRepository implements IBountyHunterRepository {
  async findById(id: string): Promise<BountyHunter | null> {
    const record = await prisma.bountyHunter.findUnique({ where: { id } });
    if (!record) return null;

    return new BountyHunter({
      id: record.id,
      nome: record.nome,
      idade: record.idade,
      email: record.email,
      senhaHash: record.senhaHash,
      role: record.role,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findByEmail(email: string): Promise<BountyHunter | null> {
    const record = await prisma.bountyHunter.findUnique({ where: { email } });
    if (!record) return null;

    return new BountyHunter({
      id: record.id,
      nome: record.nome,
      idade: record.idade,
      email: record.email,
      senhaHash: record.senhaHash,
      role: record.role,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async create(hunter: BountyHunter): Promise<void> {
    await prisma.bountyHunter.create({
      data: {
        id: hunter.id,
        nome: hunter.nome,
        idade: hunter.idade,
        email: hunter.email,
        senhaHash: hunter.senhaHash ?? '',
        role: hunter.role,
        createdAt: hunter.createdAt,
        updatedAt: hunter.updatedAt,
      },
    });
  }

  async update(hunter: BountyHunter): Promise<void> {
    await prisma.bountyHunter.update({
      where: { id: hunter.id },
      data: { role: hunter.role, updatedAt: hunter.updatedAt },
    });
  }
}
