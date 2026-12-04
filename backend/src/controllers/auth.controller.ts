import { Request, Response } from 'express';
import { User } from '../models/User.model';
import {
  getUserProfile,
  loginUser,
  logoutUser,
  refreshAuthTokens,
  registerUser,
  toggleWishlistItem,
} from '../services/auth.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { normalizeBdPhone } from '../utils/orderNumber';
import { comparePassword, hashPassword } from '../utils/password';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  return sendResponse(res, 201, 'Registration successful', result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  return sendResponse(res, 200, 'Login successful', result);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token is required');
  }
  const result = await refreshAuthTokens(token);
  return sendResponse(res, 200, 'Token refreshed', result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await logoutUser(req.user!.id);
  return sendResponse(res, 200, 'Logged out successfully');
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await getUserProfile(req.user!.id);
  return sendResponse(res, 200, 'Profile fetched', user);
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const updates: Record<string, unknown> = {};
  if (req.body.name) updates.name = req.body.name;
  if (req.body.email !== undefined) {
    updates.email = req.body.email ? req.body.email.toLowerCase() : undefined;
  }

  const user = await User.findByIdAndUpdate(req.user!.id, updates, { new: true });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return sendResponse(res, 200, 'Profile updated', {
    id: user._id.toString(),
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const ok = await comparePassword(req.body.currentPassword, user.passwordHash);
  if (!ok) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.passwordHash = await hashPassword(req.body.newPassword);
  await user.save();
  return sendResponse(res, 200, 'Password changed successfully');
});

export const addAddress = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push({
    ...req.body,
    phone: normalizeBdPhone(req.body.phone),
    isDefault: Boolean(req.body.isDefault || user.addresses.length === 0),
  });

  await user.save();
  return sendResponse(res, 201, 'Address added', user.addresses);
});

export const removeAddress = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.addresses = user.addresses.filter((a) => a._id?.toString() !== req.params.id);
  await user.save();
  return sendResponse(res, 200, 'Address removed', user.addresses);
});

export const toggleWishlist = asyncHandler(async (req: Request, res: Response) => {
  const result = await toggleWishlistItem(req.user!.id, req.params.id);
  return sendResponse(
    res,
    200,
    result.added ? 'Added to wishlist' : 'Removed from wishlist',
    result
  );
});
