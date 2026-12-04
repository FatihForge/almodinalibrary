import { Request, Response } from 'express';
import { Product } from '../models/Product.model';
import { searchGoogleBooks } from '../services/bookLookup.service';
import {
  createProduct,
  listProducts,
  updateProduct,
  updateProductStock,
} from '../services/product.service';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getPublicProducts = asyncHandler(async (req: Request, res: Response) => {
  const { products, meta } = await listProducts(req.query as Record<string, unknown>, false);
  return sendResponse(res, 200, 'Products fetched', products, meta);
});

export const getPublicProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name nameBn slug ancestors')
    .populate('bookDetails.author', 'name nameBn slug bio image')
    .populate('bookDetails.publisher', 'name nameBn slug logo')
    .lean();

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category._id,
    isActive: true,
  })
    .select('title titleBn slug price discountPrice images stock ratingsAverage')
    .limit(8)
    .lean();

  return sendResponse(res, 200, 'Product fetched', { product, relatedProducts });
});

export const getAdminProducts = asyncHandler(async (req: Request, res: Response) => {
  const { products, meta } = await listProducts(req.query as Record<string, unknown>, true);
  return sendResponse(res, 200, 'Admin products fetched', products, meta);
});

export const getAdminProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name nameBn slug')
    .populate('bookDetails.author', 'name nameBn slug')
    .populate('bookDetails.publisher', 'name nameBn slug');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return sendResponse(res, 200, 'Product fetched', product);
});

export const createAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await createProduct(req.body);
  return sendResponse(res, 201, 'Product created successfully', product);
});

export const updateAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await updateProduct(req.params.id, req.body);
  return sendResponse(res, 200, 'Product updated successfully', product);
});

export const updateAdminProductStock = asyncHandler(async (req: Request, res: Response) => {
  const product = await updateProductStock(
    req.params.id,
    req.body.stock,
    req.body.variantId
  );
  return sendResponse(res, 200, 'Product stock updated', product);
});

export const deleteAdminProduct = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Product not found');
  }
  return sendResponse(res, 200, 'Product deleted successfully');
});

export const lookupGoogleBooks = asyncHandler(async (req: Request, res: Response) => {
  const q = String(req.query.q);
  const maxResults = req.query.maxResults ? Number(req.query.maxResults) : 10;
  const suggestions = await searchGoogleBooks(q, maxResults);
  return sendResponse(res, 200, 'Book suggestions fetched', suggestions);
});
