import { createHash } from 'node:crypto';
import { prisma } from '../client';
import {
  ITokenRepository,
  RefreshTokenData,
} from '../../../../domain/repositories/ITokenRepository';
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export class PrismaTokenRepository implements ITokenRepository {
  async createRefreshToken(
    hunterId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData> {
    const value = digest(token);
    return prisma.refreshToken.upsert({
      where: { hunterId },
      create: { hunterId, token: value, expiresIn },
      update: { token: value, expiresIn },
    });
  }
  async findRefreshToken(token: string) {
    return prisma.refreshToken.findUnique({ where: { token: digest(token) } });
  }
  async deleteRefreshToken(token: string) {
    await prisma.refreshToken.deleteMany({ where: { token: digest(token) } });
  }
  async rotateRefreshToken(oldToken: string, hunterId: string, token: string, expiresIn: Date) {
    const result = await prisma.refreshToken.updateMany({
      where: { hunterId, token: digest(oldToken), expiresIn: { gt: new Date() } },
      data: { token: digest(token), expiresIn },
    });
    return result.count === 1;
  }
  async deleteRefreshTokenByHunterId(hunterId: string) {
    await prisma.refreshToken.deleteMany({ where: { hunterId } });
  }
  async invalidateToken(token: string, ttlInSeconds: number) {
    const key = digest(token);
    const expiresAt = new Date(Date.now() + ttlInSeconds * 1000);
    await prisma.revokedToken.upsert({
      where: { digest: key },
      create: { digest: key, expiresAt },
      update: { expiresAt },
    });
  }
  async isTokenInvalidated(token: string) {
    const now = new Date();
    await prisma.revokedToken.deleteMany({ where: { expiresAt: { lte: now } } });
    return Boolean(await prisma.revokedToken.findUnique({ where: { digest: digest(token) } }));
  }
}
