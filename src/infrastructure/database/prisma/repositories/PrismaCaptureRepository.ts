import { Prisma } from '@prisma/client';
import { prisma } from '../client';
import { ICaptureRepository } from '../../../../domain/repositories/ICaptureRepository';
import { Capture } from '../../../../domain/entities/Capture';
import { AppError } from '../../../../domain/errors/AppError';

export class PrismaCaptureRepository implements ICaptureRepository {
  async findById(id: string) {
    const row = await prisma.capture.findUnique({ where: { id } });
    return row ? new Capture(row) : null;
  }
  async findByHunterAndCharacter(hunterId: string, characterId: string) {
    const row = await prisma.capture.findUnique({
      where: { hunterId_characterId: { hunterId, characterId } },
    });
    return row ? new Capture(row) : null;
  }
  async findByCharacter(characterId: string) {
    const row = await prisma.capture.findUnique({ where: { characterId } });
    return row ? new Capture(row) : null;
  }
  async listByHunter(hunterId: string) {
    return (
      await prisma.capture.findMany({ where: { hunterId }, orderBy: { capturedAt: 'asc' } })
    ).map((row) => new Capture(row));
  }
  async create(data: { hunterId: string; characterId: string }): Promise<Capture> {
    // Serialize concurrent captures for the same hunter, and enforce global exclusivity in PostgreSQL.
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        return await prisma.$transaction(
          async (tx) => {
            if ((await tx.capture.count({ where: { hunterId: data.hunterId } })) >= 6) {
              throw new AppError('Limite de 6 capturas simultâneas atingido.', 409);
            }
            return new Capture(await tx.capture.create({ data }));
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2002') throw new AppError('Personagem já capturado.', 409);
          if (error.code === 'P2034' && attempt < 3) continue;
          if (error.code === 'P2034')
            throw new AppError('Conflito de concorrência. Tente novamente.', 409);
        }
        throw error;
      }
    }
    throw new AppError('Conflito de concorrência.', 409);
  }
  async delete(id: string) {
    await prisma.capture.delete({ where: { id } });
  }
}
