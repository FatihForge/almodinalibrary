import { Router } from 'express';
import { getPublicSettings, listPublicBanners } from '../controllers/bannerSetting.controller';
import { validateCoupon } from '../controllers/coupon.controller';
import { orderLimiter } from '../middlewares/rateLimiter.middleware';
import { validate } from '../middlewares/validate.middleware';
import { validateCouponSchema } from '../validators/coupon.validator';

const router = Router();

router.get('/banners', listPublicBanners);
router.get('/settings/public', getPublicSettings);
router.post('/coupons/validate', orderLimiter, validate(validateCouponSchema), validateCoupon);

export default router;
