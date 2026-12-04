import { z } from 'zod';
import { objectIdSchema } from './common.validator';

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().trim().min(2).max(40).toUpperCase(),
    discountType: z.enum(['percentage', 'fixed']),
    value: z.coerce.number().positive(),
    minOrderAmount: z.coerce.number().nonnegative().default(0),
    maxDiscount: z.coerce.number().nonnegative().optional(),
    startsAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date(),
    usageLimit: z.coerce.number().int().positive().optional(),
    isActive: z.boolean().default(true),
  }),
});

export const updateCouponSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: createCouponSchema.shape.body.partial(),
});

export const validateCouponSchema = z.object({
  body: z.object({
    code: z.string().trim().min(1).max(40),
    subtotal: z.coerce.number().nonnegative(),
  }),
});
