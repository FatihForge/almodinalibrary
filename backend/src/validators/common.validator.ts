import { z } from 'zod';

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const objectIdSchema = z
  .string()
  .regex(objectIdRegex, 'Invalid identifier format');

export const idParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const slugParamSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1).max(200),
  }),
});
