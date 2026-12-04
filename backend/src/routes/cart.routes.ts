import { Router } from 'express';
import {
  addToCart,
  deleteCartItem,
  emptyCart,
  getCart,
  updateCartItem,
} from '../controllers/cart.controller';
import { optionalAuthenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  addCartItemSchema,
  removeCartItemSchema,
  updateCartItemSchema,
} from '../validators/cart.validator';

const router = Router();

router.use(optionalAuthenticate);

router.get('/', getCart);
router.post('/items', validate(addCartItemSchema), addToCart);
router.patch('/items/:itemId', validate(updateCartItemSchema), updateCartItem);
router.delete('/items/:itemId', validate(removeCartItemSchema), deleteCartItem);
router.delete('/', emptyCart);

export default router;
