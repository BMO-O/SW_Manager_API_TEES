import pino from 'pino';
import { env } from '../../main/config/env';

export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'body.password',
      'body.senha',
      'body.senhaHash',
      'body.token',
      'body.refreshToken',
      'req.body.password',
      'req.body.senha',
      'req.body.senhaHash',
      'req.body.token',
      'req.body.refreshToken',
      'password',
      'senha',
      'senhaHash',
      'token',
      'refreshToken',
      'authorization',
      'cookie',
    ],
    censor: '[REDACTED]',
  },
  ...(env.NODE_ENV === 'development'
    ? {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' },
        },
      }
    : {}),
});
