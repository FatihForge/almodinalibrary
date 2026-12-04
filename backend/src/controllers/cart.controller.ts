import { Request, Response } from 'express';
import {
  addItemToCart,
  clearCart,
  getPopulatedCart,
  removeCartItem,
  updateCartItemQuantity,
} from '../services/cart.service';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const getCartIdentity = (req: Request) => ({
  userId: req.user?.id,
  guestToken: req.headers['x-guest-token'] ? String(req.headers['x-guest-token']) : undefined,
});

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await getPopulatedCart(getCartIdentity(req));
  return sendResponse(res, 200, 'Cart fetched', cart);
});

export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await addItemToCart(getCartIdentity(req), req.body);
  return sendResponse(res, 200, 'Item added to cart', cart);
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await updateCartItemQuantity(
    getCartIdentity(req),
    req.params.itemId,
    req.body.quantity
  );
  return sendResponse(res, 200, 'Cart updated', cart);
});

export const deleteCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await removeCartItem(getCartIdentity(req), req.params.itemId);
  return sendResponse(res, 200, 'Item removed from cart', cart);
});

export const emptyCart = asyncHandler(async (req: Request, res: Response) => {
  await clearCart(getCartIdentity(req));
  return sendResponse(res, 200, 'Cart cleared');
});
