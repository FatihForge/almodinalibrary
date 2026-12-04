import { z } from 'zod';
import { objectIdSchema } from './common.validator';

export const addCartItemSchema = z.object({
  body: z.object({
    productId: objectIdSchema,
    variantId: objectIdSchema.optional(),
    quantity: z.coerce.number().int().min(1).max(50).default(1),
  }),
});

export const updateCartItemSchema = z.object({
  params: z.object({ itemId: objectIdSchema }),
  body: z.object({
    quantity: z.coerce.number().int().min(0).max(50),
  }),
});

export const removeCartItemSchema = z.object({
  params: z.object({ itemId: objectIdSchema }),
});
