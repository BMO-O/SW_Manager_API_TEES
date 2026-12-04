import { randomUUID } from 'node:crypto';
import { ITokenRepository, RefreshTokenData } from '../../src/domain/repositories/ITokenRepository';
export class InMemoryTokenRepository implements ITokenRepository {
  private tokens = new Map<string, RefreshTokenData>();
  private revoked = new Map<string, number>();
  async createRefreshToken(hunterId: string, token: string, expiresIn: Date) {
    await this.deleteRefreshTokenByHunterId(hunterId);
    const data = { id: randomUUID(), hunterId, token, expiresIn };
    this.tokens.set(token, data);
    return data;
  }
  async findRefreshToken(token: string) {
    return this.tokens.get(token) ?? null;
  }
  async deleteRefreshToken(token: string) {
    this.tokens.delete(token);
  }
  async deleteRefreshTokenByHunterId(hunterId: string) {
    for (const [key, value] of this.tokens)
      if (value.hunterId === hunterId) this.tokens.delete(key);
  }
  async rotateRefreshToken(oldToken: string, hunterId: string, token: string, expiresIn: Date) {
    const value = this.tokens.get(oldToken);
    if (!value || value.hunterId !== hunterId || value.expiresIn <= new Date()) return false;
    this.tokens.delete(oldToken);
    this.tokens.set(token, { ...value, token, expiresIn });
    return true;
  }
  async invalidateToken(token: string, ttlInSeconds: number) {
    this.revoked.set(token, Date.now() + ttlInSeconds * 1000);
  }
  async isTokenInvalidated(token: string) {
    return (this.revoked.get(token) ?? 0) > Date.now();
  }
}
