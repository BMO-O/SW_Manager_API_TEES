import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';
import { AppError } from '../../../domain/errors/AppError';
import { PrismaTokenRepository } from '../../database/prisma/repositories/PrismaTokenRepository';
import { PrismaBountyHunterRepository } from '../../database/prisma/repositories/PrismaBountyHunterRepository';
import { env } from '../../../main/config/env';
const tokens = new PrismaTokenRepository();
const hunters = new PrismaBountyHunterRepository();
export const ensureAuthenticated = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = req.headers.authorization?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) throw new AppError('Token Bearer não fornecido.', 401);
  if (await tokens.isTokenInvalidated(token))
    throw new AppError('Sessão encerrada. Faça login novamente.', 401);
  let decoded;
  try {
    decoded = verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError('Token JWT inválido ou expirado.', 401);
  }
  if (
    typeof decoded === 'string' ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.exp !== 'number'
  )
    throw new AppError('Token inválido.', 401);
  const hunter = await hunters.findById(decoded.sub);
  if (!hunter) throw new AppError('Caçador não encontrado.', 401);
  req.user = { id: hunter.id, role: hunter.role };
  return next();
};
