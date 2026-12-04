import { z } from 'zod';
export const captureCharacterSchema = z
  .object({
    characterId: z.string().trim().min(1).optional(),
    nome: z.string().trim().min(2).optional(),
  })
  .refine((v) => Boolean(v.characterId) !== Boolean(v.nome), {
    message: 'Informe characterId ou nome (apenas um).',
  });
export const captureIdParamSchema = z.object({ capturaId: z.string().trim().min(1) });
export type CaptureCharacterInput = z.infer<typeof captureCharacterSchema>;
