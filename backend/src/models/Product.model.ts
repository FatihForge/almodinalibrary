import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type ProductType =
  | 'book'
  | 'educational_accessory'
  | 'perfume'
  | 'perfume_ator'
  | 'chocolate'
  | 'accessory'
  | 'gift_item'
  | 'kids_item'
  | 'food_item'
  | 'other';

export interface IBookDetails {
  author?: Types.ObjectId;
  authorName?: string;
  publisher?: Types.ObjectId;
  publisherName?: string;
  isbn?: string;
  edition?: string;
  pages?: number;
  language?: string;
  coverType?: 'hardcover' | 'paperback' | 'other';
  publishedYear?: string;
  googleBookId?: string;
}

export interface IProductVariant {
  _id: Types.ObjectId;
  name: string;
  nameBn?: string;
  sku?: string;
  price: number;
  discountPrice?: number;
  stock: number;
}

export interface IProduct extends Document {
  _id: Types.ObjectId;
  title: string;
  titleBn?: string;
  slug: string;
  sku?: string;
  productType: ProductType;
  category: Types.ObjectId;
  categories: Types.ObjectId[];
  price: number;
  discountPrice?: number;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  shortDescription?: string;
  description?: string;
  tags: string[];
  bookDetails?: IBookDetails;
  variants: IProductVariant[];
  isFeatured: boolean;
  isActive: boolean;
  soldCount: number;
  ratingsAverage: number;
  ratingsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const bookDetailsSchema = new Schema<IBookDetails>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'Author' },
    authorName: { type: String, trim: true, maxlength: 150 },
    publisher: { type: Schema.Types.ObjectId, ref: 'Publisher' },
    publisherName: { type: String, trim: true, maxlength: 150 },
    isbn: { type: String, trim: true, maxlength: 30 },
    edition: { type: String, trim: true, maxlength: 60 },
    pages: { type: Number, min: 1 },
    language: { type: String, trim: true, default: 'Bengali', maxlength: 50 },
    coverType: { type: String, enum: ['hardcover', 'paperback', 'other'] },
    publishedYear: { type: String, trim: true, maxlength: 20 },
    googleBookId: { type: String, trim: true, maxlength: 80 },
  },
  { _id: false }
);

const variantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    nameBn: { type: String, trim: true, maxlength: 80 },
    sku: { type: String, trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: true }
);

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true, maxlength: 250 },
    titleBn: { type: String, trim: true, maxlength: 250 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, unique: true, sparse: true, trim: true, maxlength: 80 },
    productType: {
      type: String,
      enum: [
        'book',
        'educational_accessory',
        'perfume',
        'perfume_ator',
        'chocolate',
        'accessory',
        'gift_item',
        'kids_item',
        'food_item',
        'other',
      ],
      default: 'other',
    },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    images: { type: [String], default: [] },
    shortDescription: { type: String, trim: true, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 10000 },
    tags: { type: [String], default: [] },
    bookDetails: { type: bookDetailsSchema },
    variants: { type: [variantSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    soldCount: { type: Number, default: 0, min: 0 },
    ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index(
  {
    title: 'text',
    titleBn: 'text',
    'bookDetails.authorName': 'text',
    'bookDetails.publisherName': 'text',
    tags: 'text',
    shortDescription: 'text',
  },
  {
    default_language: 'none',
    language_override: 'textIndexLanguage',
  }
);
productSchema.index({ categories: 1, isActive: 1 });
productSchema.index({ productType: 1, isActive: 1 });
productSchema.index({ price: 1, soldCount: -1, createdAt: -1 });
productSchema.index({ 'bookDetails.author': 1 });
productSchema.index({ 'bookDetails.publisher': 1 });

export const Product: Model<IProduct> = mongoose.model<IProduct>('Product', productSchema);
