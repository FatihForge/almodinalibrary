import { Request, Response } from 'express';
import { User } from '../models/User.model';
import { getAdminDashboardStats } from '../services/dashboard.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination';

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await getAdminDashboardStats();
  return sendResponse(res, 200, 'Dashboard analytics fetched', stats);
});

export const listAdminUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit, 20, 100);
  const filter: Record<string, unknown> = { role: 'customer' };

  if (req.query.search) {
    const regex = new RegExp(
      String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    filter.$or = [{ name: regex }, { phone: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name phone email isBlocked createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Customers fetched', users, buildPaginationMeta(page, limit, total));
});

export const toggleUserBlock = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  if (user.role === 'admin') {
    throw new ApiError(400, 'Admin account cannot be blocked');
  }

  user.isBlocked = Boolean(req.body.isBlocked ?? !user.isBlocked);
  if (user.isBlocked) {
    user.refreshTokenHash = undefined;
  }
  await user.save();

  return sendResponse(res, 200, user.isBlocked ? 'User blocked' : 'User unblocked', {
    id: user._id.toString(),
    isBlocked: user.isBlocked,
  });
});
