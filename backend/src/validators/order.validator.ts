import { z } from 'zod';
import { objectIdSchema } from './common.validator';

const bdPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+?88)?01[3-9]\d{8}$/, 'Must be a valid Bangladesh mobile number');

const orderItemInputSchema = z.object({
  productId: objectIdSchema,
  variantId: objectIdSchema.optional(),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const createOrderSchema = z.object({
  body: z
    .object({
      customerInfo: z.object({
        name: z.string().trim().min(2).max(120),
        phone: bdPhoneSchema,
        email: z.string().trim().email().optional().or(z.literal('')),
        district: z.string().trim().min(2).max(80),
        upazila: z.string().trim().max(80).optional(),
        addressLine: z.string().trim().min(4).max(300),
        note: z.string().trim().max(500).optional(),
      }),
      deliveryZone: z.enum(['shop_pickup', 'kushtia', 'outside_kushtia']),
      items: z.array(orderItemInputSchema).min(1, 'Order must contain at least one item').max(50),
      couponCode: z.string().trim().max(40).optional(),
      paymentMethod: z.enum(['cod', 'bkash', 'nagad', 'rocket']),
      paymentDetails: z
        .object({
          senderNumber: z.string().trim().max(20).optional(),
          senderLastDigits: z.string().trim().max(10).optional(),
          transactionId: z.string().trim().max(80).optional(),
          paidAmount: z.coerce.number().nonnegative().optional(),
        })
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (data.paymentMethod !== 'cod') {
        if (!data.paymentDetails?.transactionId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Transaction ID is required for bKash/Nagad/Rocket payments',
            path: ['paymentDetails', 'transactionId'],
          });
        }
        if (
          !data.paymentDetails?.senderNumber &&
          !data.paymentDetails?.senderLastDigits
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Sender mobile number or last digits is required',
            path: ['paymentDetails', 'senderLastDigits'],
          });
        }
      }
    }),
});

export const trackOrderSchema = z.object({
  body: z.object({
    orderNumber: z.string().trim().min(4).max(40),
    phone: bdPhoneSchema,
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    orderStatus: z.enum([
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]),
    note: z.string().trim().max(300).optional(),
  }),
});

export const updatePaymentStatusSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    paymentStatus: z.enum(['pending', 'submitted', 'verified', 'failed', 'refunded']),
    note: z.string().trim().max(300).optional(),
  }),
});
