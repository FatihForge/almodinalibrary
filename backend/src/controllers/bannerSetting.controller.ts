import { Request, Response } from 'express';
import { Banner } from '../models/Banner.model';
import { getOrCreateShopSetting } from '../services/setting.service';
import { uploadImageFile } from '../services/upload.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const listPublicBanners = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { isActive: true };
  if (req.query.position) filter.position = String(req.query.position);

  const banners = await Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
  return sendResponse(res, 200, 'Banners fetched', banners);
});

export const listAdminBanners = asyncHandler(async (_req: Request, res: Response) => {
  const banners = await Banner.find().sort({ position: 1, sortOrder: 1, createdAt: -1 }).lean();
  return sendResponse(res, 200, 'Admin banners fetched', banners);
});

export const createAdminBanner = asyncHandler(async (req: Request, res: Response) => {
  const banner = await Banner.create(req.body);
  return sendResponse(res, 201, 'Banner created', banner);
});

export const updateAdminBanner = asyncHandler(async (req: Request, res: Response) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!banner) throw new ApiError(404, 'Banner not found');
  return sendResponse(res, 200, 'Banner updated', banner);
});

export const deleteAdminBanner = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Banner.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Banner not found');
  return sendResponse(res, 200, 'Banner deleted');
});

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await getOrCreateShopSetting();
  return sendResponse(res, 200, 'Shop settings fetched', {
    shopName: settings.shopName,
    shopNameBn: settings.shopNameBn,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    facebookUrl: settings.facebookUrl,
    deliveryCharges: settings.deliveryCharges,
    paymentAccounts: settings.paymentAccounts,
  });
});

export const updateAdminSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await getOrCreateShopSetting();

  if (req.body.shopName !== undefined) settings.shopName = req.body.shopName;
  if (req.body.shopNameBn !== undefined) settings.shopNameBn = req.body.shopNameBn;
  if (req.body.address !== undefined) settings.address = req.body.address;
  if (req.body.phone !== undefined) settings.phone = req.body.phone;
  if (req.body.email !== undefined) settings.email = req.body.email;
  if (req.body.facebookUrl !== undefined) settings.facebookUrl = req.body.facebookUrl;

  if (req.body.deliveryCharges) {
    settings.deliveryCharges = {
      ...settings.deliveryCharges,
      ...req.body.deliveryCharges,
    };
  }

  if (req.body.paymentAccounts) {
    if (req.body.paymentAccounts.bkash) {
      settings.paymentAccounts.bkash = {
        ...settings.paymentAccounts.bkash,
        ...req.body.paymentAccounts.bkash,
      };
    }
    if (req.body.paymentAccounts.nagad) {
      settings.paymentAccounts.nagad = {
        ...settings.paymentAccounts.nagad,
        ...req.body.paymentAccounts.nagad,
      };
    }
    if (req.body.paymentAccounts.rocket) {
      settings.paymentAccounts.rocket = {
        ...settings.paymentAccounts.rocket,
        ...req.body.paymentAccounts.rocket,
      };
    }
  }

  await settings.save();
  return sendResponse(res, 200, 'Shop settings updated', settings);
});

export const uploadImages = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length === 0) {
    throw new ApiError(400, 'Please select at least one image file');
  }

  const uploaded = await Promise.all(files.map((file) => uploadImageFile(file)));
  return sendResponse(res, 201, 'Images uploaded successfully', uploaded);
});
