import { z } from 'zod';
import { objectIdSchema } from './common.validator';

export const createBannerSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(150),
    titleBn: z.string().trim().max(150).optional(),
    subtitle: z.string().trim().max(250).optional(),
    image: z.string().trim().min(1).max(500),
    linkUrl: z.string().trim().max(300).optional(),
    position: z.enum(['hero', 'promo']).default('hero'),
    sortOrder: z.coerce.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
});

export const updateBannerSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: createBannerSchema.shape.body.partial(),
});

const paymentAccountSchema = z.object({
  number: z.string().trim().max(25),
  accountType: z.string().trim().max(60),
  instructions: z.string().trim().max(300).optional(),
});

export const updateSettingSchema = z.object({
  body: z.object({
    shopName: z.string().trim().min(1).max(150).optional(),
    shopNameBn: z.string().trim().min(1).max(150).optional(),
    address: z.string().trim().min(1).max(300).optional(),
    phone: z.string().trim().min(5).max(30).optional(),
    email: z.string().trim().email().optional(),
    facebookUrl: z.string().trim().max(500).optional(),
    deliveryCharges: z
      .object({
        shopPickup: z.coerce.number().nonnegative().optional(),
        kushtia: z.coerce.number().nonnegative().optional(),
        outsideKushtia: z.coerce.number().nonnegative().optional(),
      })
      .optional(),
    paymentAccounts: z
      .object({
        bkash: paymentAccountSchema.partial().optional(),
        nagad: paymentAccountSchema.partial().optional(),
        rocket: paymentAccountSchema.partial().optional(),
      })
      .optional(),
  }),
});
