import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().default('http://localhost:3000'),

  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/al_madina_library'),

  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default('dev_access_secret_change_in_production_12345'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('1d'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('dev_refresh_secret_change_in_production_12345'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  ADMIN_NAME: z.string().default('Al-Madina Admin'),
  ADMIN_EMAIL: z.string().email().default('admin@almadinalibrary.com'),
  ADMIN_PHONE: z.string().default('01700000000'),
  ADMIN_PASSWORD: z.string().min(6).default('ChangeMe123!'),

  SHOP_NAME: z.string().default('Al-Madina Library & Shop'),
  SHOP_NAME_BN: z.string().default('আল-মদিনা লাইব্রেরি এন্ড শপ'),
  SHOP_ADDRESS: z.string().default('Kushtia, Bangladesh'),
  SHOP_PHONE: z.string().default('01700000000'),
  SHOP_EMAIL: z.string().default('info@almadinalibrary.com'),
  SHOP_FACEBOOK_URL: z
    .string()
    .default(
      'https://www.facebook.com/people/%E0%A6%86%E0%A6%B2-%E0%A6%AE%E0%A6%A6%E0%A6%BF%E0%A6%A8%E0%A6%BE-%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%AC%E0%A7%8D%E0%A6%B0%E0%A7%87%E0%A6%B0%E0%A6%BF-%E0%A6%8F%E0%A6%A8%E0%A7%8D%E0%A6%A1-%E0%A6%B6%E0%A6%AA-%E0%A6%95%E0%A7%81%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A7%9F%E0%A6%BE/61593065433735/'
    ),

  DELIVERY_CHARGE_PICKUP: z.coerce.number().nonnegative().default(0),
  DELIVERY_CHARGE_KUSHTIA: z.coerce.number().nonnegative().default(50),
  DELIVERY_CHARGE_OUTSIDE: z.coerce.number().nonnegative().default(120),

  BKASH_NUMBER: z.string().default('01700000000'),
  NAGAD_NUMBER: z.string().default('01700000000'),
  ROCKET_NUMBER: z.string().default('01700000000'),

  GOOGLE_BOOKS_API_KEY: z.string().optional().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),

  ENABLE_SWAGGER: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
