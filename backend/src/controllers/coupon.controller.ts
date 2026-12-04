import { Request, Response } from 'express';
import { Coupon } from '../models/Coupon.model';
import { validateAndComputeCoupon } from '../services/coupon.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const validateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const { coupon, discount } = await validateAndComputeCoupon(
    req.body.code,
    req.body.subtotal
  );
  return sendResponse(res, 200, 'Coupon is valid', {
    code: coupon.code,
    discountType: coupon.discountType,
    value: coupon.value,
    discount,
  });
});

export const listAdminCoupons = asyncHandler(async (_req: Request, res: Response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return sendResponse(res, 200, 'Coupons fetched', coupons);
});

export const createAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.create(req.body);
  return sendResponse(res, 201, 'Coupon created', coupon);
});

export const updateAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  return sendResponse(res, 200, 'Coupon updated', coupon);
});

export const deleteAdminCoupon = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Coupon.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Coupon not found');
  return sendResponse(res, 200, 'Coupon deleted');
});
