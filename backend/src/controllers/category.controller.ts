import { Request, Response } from 'express';
import { Category } from '../models/Category.model';
import {
  createCategory,
  deleteCategory,
  getCategoryTree,
  updateCategory,
} from '../services/category.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const listPublicCategories = asyncHandler(async (req: Request, res: Response) => {
  const format = String(req.query.format || 'tree');
  if (format === 'flat') {
    const categories = await Category.find({ isActive: true })
      .sort({ level: 1, sortOrder: 1, name: 1 })
      .lean();
    return sendResponse(res, 200, 'Categories fetched', categories);
  }
  const tree = await getCategoryTree(false);
  return sendResponse(res, 200, 'Category tree fetched', tree);
});

export const getCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  const children = await Category.find({ parent: category._id, isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  return sendResponse(res, 200, 'Category fetched', { category, children });
});

export const listAdminCategories = asyncHandler(async (req: Request, res: Response) => {
  const format = String(req.query.format || 'tree');
  if (format === 'flat') {
    const categories = await Category.find()
      .populate('parent', 'name nameBn slug')
      .sort({ level: 1, sortOrder: 1, name: 1 })
      .lean();
    return sendResponse(res, 200, 'Admin categories fetched', categories);
  }
  const tree = await getCategoryTree(true);
  return sendResponse(res, 200, 'Admin category tree fetched', tree);
});

export const createAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await createCategory(req.body);
  return sendResponse(res, 201, 'Category created successfully', category);
});

export const updateAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await updateCategory(req.params.id, req.body);
  return sendResponse(res, 200, 'Category updated successfully', category);
});

export const deleteAdminCategory = asyncHandler(async (req: Request, res: Response) => {
  await deleteCategory(req.params.id);
  return sendResponse(res, 200, 'Category deleted successfully');
});
