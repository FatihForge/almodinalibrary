import { z } from 'zod';
import { objectIdSchema } from './common.validator';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(120),
    nameBn: z.string().trim().max(120).optional(),
    slug: z.string().trim().max(150).optional(),
    parent: objectIdSchema.nullable().optional(),
    image: z.string().trim().max(500).optional(),
    description: z.string().trim().max(500).optional(),
    sortOrder: z.coerce.number().int().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: createCategorySchema.shape.body.partial(),
});

export const createAuthorSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(150),
    nameBn: z.string().trim().max(150).optional(),
    slug: z.string().trim().max(180).optional(),
    bio: z.string().trim().max(2000).optional(),
    image: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateAuthorSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: createAuthorSchema.shape.body.partial(),
});

export const createPublisherSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(150),
    nameBn: z.string().trim().max(150).optional(),
    slug: z.string().trim().max(180).optional(),
    description: z.string().trim().max(2000).optional(),
    logo: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updatePublisherSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: createPublisherSchema.shape.body.partial(),
});
