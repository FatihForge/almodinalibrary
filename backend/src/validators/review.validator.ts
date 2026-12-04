import { z } from 'zod';
import { objectIdSchema } from './common.validator';

export const createReviewSchema = z.object({
  params: z.object({ productId: objectIdSchema }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).optional(),
  }),
});

export const toggleReviewApprovalSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    isApproved: z.boolean(),
  }),
});
