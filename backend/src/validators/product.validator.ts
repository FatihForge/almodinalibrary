import { z } from 'zod';
import { objectIdSchema } from './common.validator';

const productTypeEnum = z.enum([
  'book',
  'educational_accessory',
  'perfume',
  'perfume_ator',
  'chocolate',
  'accessory',
  'gift_item',
  'kids_item',
  'food_item',
  'other',
]);

const variantInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  nameBn: z.string().trim().max(80).optional(),
  sku: z.string().trim().max(60).optional(),
  price: z.coerce.number().nonnegative(),
  discountPrice: z.coerce.number().nonnegative().optional(),
  stock: z.coerce.number().int().nonnegative(),
});

const bookDetailsInputSchema = z.object({
  author: objectIdSchema.optional(),
  authorName: z.string().trim().max(150).optional(),
  publisher: objectIdSchema.optional(),
  publisherName: z.string().trim().max(150).optional(),
  isbn: z.string().trim().max(30).optional(),
  edition: z.string().trim().max(60).optional(),
  pages: z.coerce.number().int().positive().optional(),
  language: z.string().trim().max(50).optional(),
  coverType: z.enum(['hardcover', 'paperback', 'other']).optional(),
  publishedYear: z.string().trim().max(20).optional(),
  googleBookId: z.string().trim().max(80).optional(),
});

export const createProductSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(1).max(250),
      titleBn: z.string().trim().max(250).optional(),
      slug: z.string().trim().max(260).optional(),
      sku: z.string().trim().max(80).optional(),
      productType: productTypeEnum.default('other'),
      category: objectIdSchema,
      price: z.coerce.number().nonnegative(),
      discountPrice: z.coerce.number().nonnegative().optional(),
      stock: z.coerce.number().int().nonnegative().default(0),
      lowStockThreshold: z.coerce.number().int().nonnegative().default(5),
      images: z.array(z.string().trim().max(1000)).max(10).default([]),
      shortDescription: z.string().trim().max(500).optional(),
      description: z.string().trim().max(10000).optional(),
      tags: z.array(z.string().trim().max(50)).max(30).default([]),
      bookDetails: bookDetailsInputSchema.optional(),
      variants: z.array(variantInputSchema).max(30).default([]),
      isFeatured: z.boolean().default(false),
      isActive: z.boolean().default(true),
    })
    .refine(
      (data) => data.discountPrice === undefined || data.discountPrice <= data.price,
      {
        message: 'Discount price cannot exceed regular price',
        path: ['discountPrice'],
      }
    ),
});

export const updateProductSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      title: z.string().trim().min(1).max(250).optional(),
      titleBn: z.string().trim().max(250).optional(),
      slug: z.string().trim().max(260).optional(),
      sku: z.string().trim().max(80).optional(),
      productType: productTypeEnum.optional(),
      category: objectIdSchema.optional(),
      price: z.coerce.number().nonnegative().optional(),
      discountPrice: z.coerce.number().nonnegative().nullable().optional(),
      stock: z.coerce.number().int().nonnegative().optional(),
      lowStockThreshold: z.coerce.number().int().nonnegative().optional(),
      images: z.array(z.string().trim().max(1000)).max(10).optional(),
      shortDescription: z.string().trim().max(500).optional(),
      description: z.string().trim().max(10000).optional(),
      tags: z.array(z.string().trim().max(50)).max(30).optional(),
      bookDetails: bookDetailsInputSchema.optional(),
      variants: z.array(variantInputSchema).max(30).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
    })
    .refine(
      (data) =>
        data.discountPrice === undefined ||
        data.discountPrice === null ||
        data.price === undefined ||
        data.discountPrice <= data.price,
      {
        message: 'Discount price cannot exceed regular price',
        path: ['discountPrice'],
      }
    ),
});

export const updateStockSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    stock: z.coerce.number().int().nonnegative(),
    variantId: objectIdSchema.optional(),
  }),
});

export const bookLookupQuerySchema = z.object({
  query: z.object({
    q: z.string().trim().min(2, 'Search query must be at least 2 characters').max(150),
    maxResults: z.coerce.number().int().min(1).max(20).optional(),
  }),
});
