import { Coupon, ICoupon } from '../models/Coupon.model';
import { ApiError } from '../utils/ApiError';

export interface CouponValidationResult {
  coupon: ICoupon;
  discount: number;
}

export const validateAndComputeCoupon = async (
  code: string,
  subtotal: number
): Promise<CouponValidationResult> => {
  const cleanCode = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });

  if (!coupon) {
    throw new ApiError(404, 'Invalid or inactive coupon code');
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw new ApiError(400, 'This coupon is not active yet');
  }

  if (coupon.expiresAt < now) {
    throw new ApiError(400, 'This coupon has expired');
  }

  if (coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, 'This coupon usage limit has been reached');
  }

  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order amount of ${coupon.minOrderAmount} BDT is required for this coupon`
    );
  }

  let discount =
    coupon.discountType === 'percentage'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscount !== undefined) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  discount = Math.min(discount, subtotal);
  return { coupon, discount };
};
