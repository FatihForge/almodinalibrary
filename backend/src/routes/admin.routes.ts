import { Router } from 'express';
import { getDashboard, listAdminUsers, toggleUserBlock } from '../controllers/admin.controller';
import {
  createAdminBanner,
  deleteAdminBanner,
  listAdminBanners,
  updateAdminBanner,
  updateAdminSettings,
  uploadImages,
} from '../controllers/bannerSetting.controller';
import {
  createAuthor,
  createPublisher,
  deleteAuthor,
  deletePublisher,
  updateAuthor,
  updatePublisher,
} from '../controllers/catalog.controller';
import {
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
} from '../controllers/category.controller';
import {
  createAdminCoupon,
  deleteAdminCoupon,
  listAdminCoupons,
  updateAdminCoupon,
} from '../controllers/coupon.controller';
import {
  adminGetOrderInvoice,
  adminUpdateOrderStatus,
  adminUpdatePaymentStatus,
  getAdminOrderById,
  getAdminOrders,
} from '../controllers/order.controller';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProductById,
  getAdminProducts,
  lookupGoogleBooks,
  updateAdminProduct,
  updateAdminProductStock,
} from '../controllers/product.controller';
import {
  adminDeleteReview,
  adminListReviews,
  adminToggleReviewApproval,
} from '../controllers/review.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { lookupLimiter } from '../middlewares/rateLimiter.middleware';
import { requireAdmin } from '../middlewares/role.middleware';
import { uploadImageMiddleware } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createBannerSchema,
  updateBannerSchema,
  updateSettingSchema,
} from '../validators/bannerSetting.validator';
import {
  createAuthorSchema,
  createCategorySchema,
  createPublisherSchema,
  updateAuthorSchema,
  updateCategorySchema,
  updatePublisherSchema,
} from '../validators/category.validator';
import { idParamSchema } from '../validators/common.validator';
import { createCouponSchema, updateCouponSchema } from '../validators/coupon.validator';
import {
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from '../validators/order.validator';
import {
  bookLookupQuerySchema,
  createProductSchema,
  updateProductSchema,
  updateStockSchema,
} from '../validators/product.validator';
import { toggleReviewApprovalSchema } from '../validators/review.validator';

const router = Router();

// Strict Admin guard on all /api/v1/admin/* endpoints
router.use(authenticate, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboard);

// Google Books Auto-Suggest Lookup
router.get('/books/lookup', lookupLimiter, validate(bookLookupQuerySchema), lookupGoogleBooks);

// Image Upload
router.post('/upload', uploadImageMiddleware.array('images', 6), uploadImages);

// Categories
router.get('/categories', listAdminCategories);
router.post('/categories', validate(createCategorySchema), createAdminCategory);
router.patch('/categories/:id', validate(updateCategorySchema), updateAdminCategory);
router.delete('/categories/:id', validate(idParamSchema), deleteAdminCategory);

// Authors & Publishers
router.post('/authors', validate(createAuthorSchema), createAuthor);
router.patch('/authors/:id', validate(updateAuthorSchema), updateAuthor);
router.delete('/authors/:id', validate(idParamSchema), deleteAuthor);

router.post('/publishers', validate(createPublisherSchema), createPublisher);
router.patch('/publishers/:id', validate(updatePublisherSchema), updatePublisher);
router.delete('/publishers/:id', validate(idParamSchema), deletePublisher);

// Products
router.get('/products', getAdminProducts);
router.get('/products/:id', validate(idParamSchema), getAdminProductById);
router.post('/products', validate(createProductSchema), createAdminProduct);
router.patch('/products/:id', validate(updateProductSchema), updateAdminProduct);
router.patch('/products/:id/stock', validate(updateStockSchema), updateAdminProductStock);
router.delete('/products/:id', validate(idParamSchema), deleteAdminProduct);

// Orders & Invoice
router.get('/orders', getAdminOrders);
router.get('/orders/:id', validate(idParamSchema), getAdminOrderById);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), adminUpdateOrderStatus);
router.patch('/orders/:id/payment', validate(updatePaymentStatusSchema), adminUpdatePaymentStatus);
router.get('/orders/:id/invoice', validate(idParamSchema), adminGetOrderInvoice);

// Users
router.get('/users', listAdminUsers);
router.patch('/users/:id/block', validate(idParamSchema), toggleUserBlock);

// Coupons
router.get('/coupons', listAdminCoupons);
router.post('/coupons', validate(createCouponSchema), createAdminCoupon);
router.patch('/coupons/:id', validate(updateCouponSchema), updateAdminCoupon);
router.delete('/coupons/:id', validate(idParamSchema), deleteAdminCoupon);

// Reviews Moderation
router.get('/reviews', adminListReviews);
router.patch('/reviews/:id', validate(toggleReviewApprovalSchema), adminToggleReviewApproval);
router.delete('/reviews/:id', validate(idParamSchema), adminDeleteReview);

// Banners & Settings
router.get('/banners', listAdminBanners);
router.post('/banners', validate(createBannerSchema), createAdminBanner);
router.patch('/banners/:id', validate(updateBannerSchema), updateAdminBanner);
router.delete('/banners/:id', validate(idParamSchema), deleteAdminBanner);

router.patch('/settings', validate(updateSettingSchema), updateAdminSettings);

export default router;
