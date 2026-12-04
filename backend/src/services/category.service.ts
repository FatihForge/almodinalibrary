import { Types } from 'mongoose';
import { Category, ICategory, ICategoryAncestor } from '../models/Category.model';
import { Product } from '../models/Product.model';
import { ApiError } from '../utils/ApiError';
import { createSlug } from '../utils/slugify';

export interface CategoryTreeNode {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  parent: string | null;
  level: number;
  image?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  children: CategoryTreeNode[];
}

const buildAncestorsFromParent = async (
  parentId: string | null | undefined,
  selfId?: Types.ObjectId
): Promise<{ ancestors: ICategoryAncestor[]; level: number; parent: Types.ObjectId | null }> => {
  if (!parentId) {
    return { ancestors: [], level: 0, parent: null };
  }

  if (selfId && parentId === selfId.toString()) {
    throw new ApiError(400, 'A category cannot be its own parent');
  }

  const parentCat = await Category.findById(parentId);
  if (!parentCat) {
    throw new ApiError(404, 'Parent category not found');
  }

  if (selfId && parentCat.ancestors.some((a) => a._id.equals(selfId))) {
    throw new ApiError(400, 'Cannot move a category under its own descendant');
  }

  const ancestors: ICategoryAncestor[] = [
    ...parentCat.ancestors,
    {
      _id: parentCat._id,
      name: parentCat.name,
      nameBn: parentCat.nameBn,
      slug: parentCat.slug,
    },
  ];

  return {
    ancestors,
    level: parentCat.level + 1,
    parent: parentCat._id,
  };
};

export const createCategory = async (input: {
  name: string;
  nameBn?: string;
  slug?: string;
  parent?: string | null;
  image?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<ICategory> => {
  const rawSlug = input.slug ? createSlug(input.slug) : createSlug(input.name);
  const existingSlug = await Category.findOne({ slug: rawSlug });
  const slug = existingSlug ? createSlug(input.name, true) : rawSlug;

  const { ancestors, level, parent } = await buildAncestorsFromParent(input.parent);

  return Category.create({
    name: input.name,
    nameBn: input.nameBn,
    slug,
    parent,
    ancestors,
    level,
    image: input.image,
    description: input.description,
    sortOrder: input.sortOrder ?? 0,
    isActive: input.isActive ?? true,
  });
};

export const updateCategory = async (
  id: string,
  input: Partial<{
    name: string;
    nameBn: string;
    slug: string;
    parent: string | null;
    image: string;
    description: string;
    sortOrder: number;
    isActive: boolean;
  }>
): Promise<ICategory> => {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  if (input.slug) {
    const newSlug = createSlug(input.slug);
    const conflict = await Category.findOne({ slug: newSlug, _id: { $ne: category._id } });
    if (conflict) {
      throw new ApiError(409, 'Category slug already exists');
    }
    category.slug = newSlug;
  }

  if (input.parent !== undefined) {
    const { ancestors, level, parent } = await buildAncestorsFromParent(input.parent, category._id);
    category.parent = parent;
    category.ancestors = ancestors;
    category.level = level;
  }

  if (input.name !== undefined) category.name = input.name;
  if (input.nameBn !== undefined) category.nameBn = input.nameBn;
  if (input.image !== undefined) category.image = input.image;
  if (input.description !== undefined) category.description = input.description;
  if (input.sortOrder !== undefined) category.sortOrder = input.sortOrder;
  if (input.isActive !== undefined) category.isActive = input.isActive;

  await category.save();

  // Refresh descendant ancestor metadata if name/slug/parent changed
  const descendants = await Category.find({ 'ancestors._id': category._id }).sort({ level: 1 });
  for (const desc of descendants) {
    const { ancestors, level } = await buildAncestorsFromParent(desc.parent?.toString());
    desc.ancestors = ancestors;
    desc.level = level;
    await desc.save();
  }

  return category;
};

export const deleteCategory = async (id: string): Promise<void> => {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const hasChild = await Category.exists({ parent: category._id });
  if (hasChild) {
    throw new ApiError(400, 'Delete or move child categories before deleting this category');
  }

  const hasProduct = await Product.exists({ categories: category._id });
  if (hasProduct) {
    throw new ApiError(400, 'Reassign or delete products in this category first');
  }

  await category.deleteOne();
};

export const getCategoryTree = async (includeInactive = false): Promise<CategoryTreeNode[]> => {
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ level: 1, sortOrder: 1, name: 1 }).lean();

  const map = new Map<string, CategoryTreeNode>();
  const roots: CategoryTreeNode[] = [];

  for (const cat of categories) {
    map.set(cat._id.toString(), {
      _id: cat._id.toString(),
      name: cat.name,
      nameBn: cat.nameBn,
      slug: cat.slug,
      parent: cat.parent ? cat.parent.toString() : null,
      level: cat.level,
      image: cat.image,
      description: cat.description,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      children: [],
    });
  }

  for (const node of map.values()) {
    if (node.parent && map.has(node.parent)) {
      map.get(node.parent)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
};
