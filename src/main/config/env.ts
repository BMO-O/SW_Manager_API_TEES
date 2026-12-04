import 'dotenv/config';
import { z } from 'zod';
const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3333),
    DATABASE_URL: z
      .string()
      .url()
      .refine((s) => /^postgres(ql)?:\/\//.test(s), 'URL PostgreSQL obrigatória'),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.coerce.number().int().min(60).max(900).default(900),
    CORS_ORIGIN: z.string().default('http://localhost:3333'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    USE_EXTERNAL_API: z
      .enum(['true', 'false'])
      .default('true')
      .transform((s) => s === 'true'),
    SWAPI_BASE_URL: z.string().url().default('https://swapi.dev/api'),
    TRUST_PROXY: z.enum(['0', '1']).default('0').transform(Number),
  })
  .refine(
    (value) => value.NODE_ENV !== 'production' || !value.JWT_SECRET.startsWith('change-this-'),
    { path: ['JWT_SECRET'], message: 'Substitua o segredo de exemplo em produção.' },
  );
const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error(
    'Variáveis de ambiente inválidas:',
    result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
  );
  throw new Error('Configuração inválida.');
}
export const env = result.data;
