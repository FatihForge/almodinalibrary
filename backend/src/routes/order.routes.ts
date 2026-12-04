import { Router } from 'express';
import {
  createOrder,
  getMyOrderById,
  getMyOrders,
  trackOrder,
} from '../controllers/order.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware';
import { orderLimiter } from '../middlewares/rateLimiter.middleware';
import { validate } from '../middlewares/validate.middleware';
import { idParamSchema } from '../validators/common.validator';
import { createOrderSchema, trackOrderSchema } from '../validators/order.validator';

const router = Router();

router.post('/', orderLimiter, optionalAuthenticate, validate(createOrderSchema), createOrder);
router.post('/track', orderLimiter, validate(trackOrderSchema), trackOrder);

router.get('/my', authenticate, getMyOrders);
router.get('/my/:id', authenticate, validate(idParamSchema), getMyOrderById);

export default router;
