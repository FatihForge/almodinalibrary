import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Product } from '../models/Product.model';
import { Review } from '../models/Review.model';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination';

const recalculateProductRating = async (productId: Types.ObjectId): Promise<void> => {
  const agg = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: '$product',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingsAverage = agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0;
  const ratingsCount = agg[0]?.count || 0;

  await Product.findByIdAndUpdate(productId, { ratingsAverage, ratingsCount });
};

export const listProductReviews = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit, 10, 50);
  const filter = { product: req.params.productId, isApproved: true };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Reviews fetched', reviews, buildPaginationMeta(page, limit, total));
});

export const upsertProductReview = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findOne({ _id: req.params.productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const review = await Review.findOneAndUpdate(
    { user: req.user!._id, product: product._id },
    {
      rating: req.body.rating,
      comment: req.body.comment,
      isApproved: true,
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await recalculateProductRating(product._id);
  return sendResponse(res, 201, 'Review submitted', review);
});

export const adminListReviews = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit, 20, 100);
  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('user', 'name phone')
      .populate('product', 'title titleBn slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(),
  ]);

  return sendResponse(res, 200, 'All reviews fetched', reviews, buildPaginationMeta(page, limit, total));
});

export const adminToggleReviewApproval = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { isApproved: req.body.isApproved },
    { new: true }
  );
  if (!review) throw new ApiError(404, 'Review not found');

  await recalculateProductRating(review.product);
  return sendResponse(res, 200, 'Review moderation updated', review);
});

export const adminDeleteReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  await recalculateProductRating(review.product);
  return sendResponse(res, 200, 'Review deleted');
});
