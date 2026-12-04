import { Router } from 'express';
import { listAuthors, listPublishers } from '../controllers/catalog.controller';
import { getCategoryBySlug, listPublicCategories } from '../controllers/category.controller';
import { getPublicProductBySlug, getPublicProducts } from '../controllers/product.controller';
import { listProductReviews, upsertProductReview } from '../controllers/review.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { slugParamSchema } from '../validators/common.validator';
import { createReviewSchema } from '../validators/review.validator';
import { z } from 'zod';
import { objectIdSchema } from '../validators/common.validator';

const router = Router();

router.get('/categories', listPublicCategories);
router.get('/categories/:slug', validate(slugParamSchema), getCategoryBySlug);

router.get('/authors', listAuthors);
router.get('/publishers', listPublishers);

router.get('/products', getPublicProducts);
router.get('/products/:slug', validate(slugParamSchema), getPublicProductBySlug);

const productIdParamSchema = z.object({ params: z.object({ productId: objectIdSchema }) });
router.get('/products/:productId/reviews', validate(productIdParamSchema), listProductReviews);
router.post(
  '/products/:productId/reviews',
  authenticate,
  validate(createReviewSchema),
  upsertProductReview
);

export default router;
