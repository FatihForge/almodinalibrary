import { Request, Response } from 'express';
import { Order } from '../models/Order.model';
import { clearCart } from '../services/cart.service';
import {
  getOrderInvoice,
  getUserOrders,
  listAdminOrders,
  placeOrder,
  trackOrderByNumberAndPhone,
  updateOrderStatusByAdmin,
  updatePaymentStatusByAdmin,
} from '../services/order.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await placeOrder({
    userId: req.user?.id,
    ...req.body,
  });

  // Best-effort clear user/guest cart if present
  const guestToken = req.headers['x-guest-token']
    ? String(req.headers['x-guest-token'])
    : undefined;
  if (req.user?.id || guestToken) {
    await clearCart({ userId: req.user?.id, guestToken }).catch(() => undefined);
  }

  return sendResponse(res, 201, 'Order placed successfully', order);
});

export const trackOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await trackOrderByNumberAndPhone(req.body.orderNumber, req.body.phone);
  return sendResponse(res, 200, 'Order status fetched', order);
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const { orders, meta } = await getUserOrders(
    req.user!.id,
    req.query as Record<string, unknown>
  );
  return sendResponse(res, 200, 'Orders fetched', orders, meta);
});

export const getMyOrderById = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!.id }).lean();
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  return sendResponse(res, 200, 'Order details fetched', order);
});

export const getAdminOrders = asyncHandler(async (req: Request, res: Response) => {
  const { orders, meta } = await listAdminOrders(req.query as Record<string, unknown>);
  return sendResponse(res, 200, 'Admin orders fetched', orders, meta);
});

export const getAdminOrderById = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name phone email')
    .lean();
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  return sendResponse(res, 200, 'Order details fetched', order);
});

export const adminUpdateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const order = await updateOrderStatusByAdmin(
    req.params.id,
    req.user!.id,
    req.body.orderStatus,
    req.body.note
  );
  return sendResponse(res, 200, 'Order status updated', order);
});

export const adminUpdatePaymentStatus = asyncHandler(async (req: Request, res: Response) => {
  const order = await updatePaymentStatusByAdmin(
    req.params.id,
    req.user!.id,
    req.body.paymentStatus,
    req.body.note
  );
  return sendResponse(res, 200, 'Payment status updated', order);
});

export const adminGetOrderInvoice = asyncHandler(async (req: Request, res: Response) => {
  const invoice = await getOrderInvoice(req.params.id);
  return sendResponse(res, 200, 'Order invoice generated', invoice);
});
