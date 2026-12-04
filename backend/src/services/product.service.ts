import { FilterQuery, SortOrder, Types } from 'mongoose';
import { Author } from '../models/Author.model';
import { Category } from '../models/Category.model';
import { IBookDetails, IProduct, Product, ProductType } from '../models/Product.model';
import { Publisher } from '../models/Publisher.model';
import { ApiError } from '../utils/ApiError';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination';
import { createSlug } from '../utils/slugify';

const resolveCategoryHierarchy = async (categoryId: string): Promise<Types.ObjectId[]> => {
  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  return [category._id, ...category.ancestors.map((a) => a._id)];
};

const resolveBookRelations = async (
  bookDetails?: Partial<IBookDetails>
): Promise<IBookDetails | undefined> => {
  if (!bookDetails) return undefined;

  const resolved: IBookDetails = { ...bookDetails };

  if (!resolved.author && resolved.authorName) {
    const cleanName = resolved.authorName.trim();
    let author = await Author.findOne({
      $or: [{ name: new RegExp(`^${cleanName}$`, 'i') }, { nameBn: cleanName }],
    });
    if (!author) {
      author = await Author.create({
        name: cleanName,
        slug: createSlug(cleanName, true),
      });
    }
    resolved.author = author._id;
    resolved.authorName = author.name;
  } else if (resolved.author && !resolved.authorName) {
    const author = await Author.findById(resolved.author);
    if (author) resolved.authorName = author.name;
  }

  if (!resolved.publisher && resolved.publisherName) {
    const cleanPub = resolved.publisherName.trim();
    let publisher = await Publisher.findOne({
      $or: [{ name: new RegExp(`^${cleanPub}$`, 'i') }, { nameBn: cleanPub }],
    });
    if (!publisher) {
      publisher = await Publisher.create({
        name: cleanPub,
        slug: createSlug(cleanPub, true),
      });
    }
    resolved.publisher = publisher._id;
    resolved.publisherName = publisher.name;
  } else if (resolved.publisher && !resolved.publisherName) {
    const publisher = await Publisher.findById(resolved.publisher);
    if (publisher) resolved.publisherName = publisher.name;
  }

  return resolved;
};

export const createProduct = async (input: Record<string, unknown>): Promise<IProduct> => {
  const title = String(input.title);
  const rawSlug = input.slug ? createSlug(String(input.slug)) : createSlug(title);
  const slugConflict = await Product.findOne({ slug: rawSlug });
  const slug = slugConflict ? createSlug(title, true) : rawSlug;

  const categories = await resolveCategoryHierarchy(String(input.category));
  const bookDetails = await resolveBookRelations(
    input.bookDetails as Partial<IBookDetails> | undefined
  );

  const variants = Array.isArray(input.variants) ? input.variants : [];
  const computedStock =
    variants.length > 0
      ? variants.reduce((sum, v: { stock?: number }) => sum + (Number(v.stock) || 0), 0)
      : Number(input.stock ?? 0);

  return Product.create({
    ...input,
    slug,
    categories,
    bookDetails,
    stock: computedStock,
  });
};

export const updateProduct = async (
  id: string,
  input: Record<string, unknown>
): Promise<IProduct> => {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (input.slug) {
    const newSlug = createSlug(String(input.slug));
    const conflict = await Product.findOne({ slug: newSlug, _id: { $ne: product._id } });
    if (conflict) {
      throw new ApiError(409, 'Product slug already exists');
    }
    input.slug = newSlug;
  }

  if (input.category) {
    input.categories = await resolveCategoryHierarchy(String(input.category));
  }

  if (input.bookDetails) {
    input.bookDetails = await resolveBookRelations(input.bookDetails as Partial<IBookDetails>);
  }

  if (Array.isArray(input.variants) && input.variants.length > 0) {
    input.stock = input.variants.reduce(
      (sum, v: { stock?: number }) => sum + (Number(v.stock) || 0),
      0
    );
  }

  Object.assign(product, input);
  await product.save();
  return product;
};

export const updateProductStock = async (
  productId: string,
  stock: number,
  variantId?: string
): Promise<IProduct> => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (variantId) {
    const variant = product.variants.find((v) => v._id.toString() === variantId);
    if (!variant) {
      throw new ApiError(404, 'Product variant not found');
    }
    variant.stock = stock;
    product.stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  } else {
    product.stock = stock;
  }

  await product.save();
  return product;
};

export const listProducts = async (
  query: Record<string, unknown>,
  includeInactive = false
) => {
  const { page, limit, skip } = getPaginationParams(query.page, query.limit, 20, 100);
  const filter: FilterQuery<IProduct> = includeInactive ? {} : { isActive: true };

  if (query.productType) {
    filter.productType = String(query.productType) as ProductType;
  }

  if (query.category) {
    const catParam = String(query.category);
    if (/^[0-9a-fA-F]{24}$/.test(catParam)) {
      filter.categories = new Types.ObjectId(catParam);
    } else {
      const cat = await Category.findOne({ slug: catParam });
      if (!cat) {
        return { products: [], meta: buildPaginationMeta(page, limit, 0) };
      }
      filter.categories = cat._id;
    }
  }

  if (query.author) {
    filter['bookDetails.author'] = new Types.ObjectId(String(query.author));
  }

  if (query.publisher) {
    filter['bookDetails.publisher'] = new Types.ObjectId(String(query.publisher));
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  }

  if (query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  if (query.search) {
    const term = String(query.search).trim();
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { title: regex },
      { titleBn: regex },
      { 'bookDetails.authorName': regex },
      { 'bookDetails.publisherName': regex },
      { tags: regex },
    ];
  }

  const sortMap: Record<string, Record<string, SortOrder>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    bestseller: { soldCount: -1, createdAt: -1 },
    rating: { ratingsAverage: -1, ratingsCount: -1 },
  };
  const sortKey = String(query.sort || 'newest');
  const sortOption = sortMap[sortKey] || sortMap.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name nameBn slug')
      .populate('bookDetails.author', 'name nameBn slug')
      .populate('bookDetails.publisher', 'name nameBn slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    meta: buildPaginationMeta(page, limit, total),
  };
};
