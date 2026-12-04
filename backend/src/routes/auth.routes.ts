import { Router } from 'express';
import {
  addAddress,
  changePassword,
  getMe,
  login,
  logout,
  refresh,
  register,
  removeAddress,
  toggleWishlist,
  updateProfile,
} from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authLimiter } from '../middlewares/rateLimiter.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  addAddressSchema,
  changePasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/auth.validator';
import { idParamSchema } from '../validators/common.validator';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', authLimiter, validate(refreshTokenSchema), refresh);

router.use(authenticate);
router.post('/logout', logout);
router.get('/me', getMe);
router.patch('/me', validate(updateProfileSchema), updateProfile);
router.patch('/change-password', validate(changePasswordSchema), changePassword);
router.post('/addresses', validate(addAddressSchema), addAddress);
router.delete('/addresses/:id', validate(idParamSchema), removeAddress);
router.post('/wishlist/:id', validate(idParamSchema), toggleWishlist);

export default router;
