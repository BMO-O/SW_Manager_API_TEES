import { z } from 'zod';

export const createHunterSchema = z.object({
  id: z.string().trim().min(1).optional(),
  nome: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres.'),
  idade: z.number().int().positive('A idade deve ser um número inteiro maior que zero.'),
  email: z.string().trim().toLowerCase().email('E-mail inválido.'),
  senha: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .refine((s) => Buffer.byteLength(s, 'utf8') <= 72, 'Senha excede 72 bytes.'),
});

export const authenticateHunterSchema = z.object({
  email: z.string().trim().toLowerCase().email('E-mail inválido.'),
  senha: z.string().min(1, 'A senha é obrigatória.'),
});

export const updateHunterRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN'], {
    message: 'O papel deve ser USER ou ADMIN.',
  }),
});

export type CreateHunterInput = z.infer<typeof createHunterSchema>;
export type AuthenticateHunterInput = z.infer<typeof authenticateHunterSchema>;
export type UpdateHunterRoleInput = z.infer<typeof updateHunterRoleSchema>;
