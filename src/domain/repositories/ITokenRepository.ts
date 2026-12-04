export interface RefreshTokenData {
  id: string;
  token: string;
  hunterId: string;
  expiresIn: Date;
}

export interface ITokenRepository {
  createRefreshToken(hunterId: string, token: string, expiresIn: Date): Promise<RefreshTokenData>;
  findRefreshToken(token: string): Promise<RefreshTokenData | null>;
  rotateRefreshToken(
    oldToken: string,
    hunterId: string,
    token: string,
    expiresIn: Date,
  ): Promise<boolean>;
  deleteRefreshToken(token: string): Promise<void>;
  deleteRefreshTokenByHunterId(hunterId: string): Promise<void>;

  invalidateToken(token: string, ttlInSeconds: number): Promise<void>;
  isTokenInvalidated(token: string): Promise<boolean>;
}
