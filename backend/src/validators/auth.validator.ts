import { z } from 'zod';

const bdPhoneSchema = z
  .string()
  .trim()
  .min(11, 'Valid phone number is required')
  .max(15)
  .regex(/^(\+?88)?01[3-9]\d{8}$/, 'Must be a valid Bangladesh mobile number');

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    phone: bdPhoneSchema,
    email: z.string().trim().email().optional().or(z.literal('')),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(3, 'Phone or email is required').max(120),
    password: z.string().min(1, 'Password is required').max(100),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().trim().min(10).optional(),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.string().trim().email().optional().or(z.literal('')),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(6).max(100),
  }),
});

export const addAddressSchema = z.object({
  body: z.object({
    label: z.string().trim().max(50).optional(),
    recipientName: z.string().trim().min(2).max(100),
    phone: bdPhoneSchema,
    district: z.string().trim().min(2).max(80),
    upazila: z.string().trim().max(80).optional(),
    addressLine: z.string().trim().min(5).max(300),
    isDefault: z.boolean().optional(),
  }),
});
