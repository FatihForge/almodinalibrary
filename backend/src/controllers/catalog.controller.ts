import { Request, Response } from 'express';
import { Author } from '../models/Author.model';
import { Product } from '../models/Product.model';
import { Publisher } from '../models/Publisher.model';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { createSlug } from '../utils/slugify';

export const listAuthors = asyncHandler(async (req: Request, res: Response) => {
  const search = req.query.search ? String(req.query.search).trim() : '';
  const filter: Record<string, unknown> = { isActive: true };
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { nameBn: regex }];
  }
  const authors = await Author.find(filter).sort({ name: 1 }).lean();
  return sendResponse(res, 200, 'Authors fetched', authors);
});

export const createAuthor = asyncHandler(async (req: Request, res: Response) => {
  const rawSlug = req.body.slug ? createSlug(req.body.slug) : createSlug(req.body.name);
  const exists = await Author.findOne({ slug: rawSlug });
  const slug = exists ? createSlug(req.body.name, true) : rawSlug;

  const author = await Author.create({ ...req.body, slug });
  return sendResponse(res, 201, 'Author created', author);
});

export const updateAuthor = asyncHandler(async (req: Request, res: Response) => {
  const author = await Author.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!author) throw new ApiError(404, 'Author not found');
  return sendResponse(res, 200, 'Author updated', author);
});

export const deleteAuthor = asyncHandler(async (req: Request, res: Response) => {
  const inUse = await Product.exists({ 'bookDetails.author': req.params.id });
  if (inUse) {
    throw new ApiError(400, 'Cannot delete author linked to existing books');
  }
  const deleted = await Author.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Author not found');
  return sendResponse(res, 200, 'Author deleted');
});

export const listPublishers = asyncHandler(async (req: Request, res: Response) => {
  const search = req.query.search ? String(req.query.search).trim() : '';
  const filter: Record<string, unknown> = { isActive: true };
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { nameBn: regex }];
  }
  const publishers = await Publisher.find(filter).sort({ name: 1 }).lean();
  return sendResponse(res, 200, 'Publishers fetched', publishers);
});

export const createPublisher = asyncHandler(async (req: Request, res: Response) => {
  const rawSlug = req.body.slug ? createSlug(req.body.slug) : createSlug(req.body.name);
  const exists = await Publisher.findOne({ slug: rawSlug });
  const slug = exists ? createSlug(req.body.name, true) : rawSlug;

  const publisher = await Publisher.create({ ...req.body, slug });
  return sendResponse(res, 201, 'Publisher created', publisher);
});

export const updatePublisher = asyncHandler(async (req: Request, res: Response) => {
  const publisher = await Publisher.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!publisher) throw new ApiError(404, 'Publisher not found');
  return sendResponse(res, 200, 'Publisher updated', publisher);
});

export const deletePublisher = asyncHandler(async (req: Request, res: Response) => {
  const inUse = await Product.exists({ 'bookDetails.publisher': req.params.id });
  if (inUse) {
    throw new ApiError(400, 'Cannot delete publisher linked to existing books');
  }
  const deleted = await Publisher.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Publisher not found');
  return sendResponse(res, 200, 'Publisher deleted');
});
