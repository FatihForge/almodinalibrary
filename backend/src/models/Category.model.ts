import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface ICategoryAncestor {
  _id: Types.ObjectId;
  name: string;
  nameBn?: string;
  slug: string;
}

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: string;
  nameBn?: string;
  slug: string;
  parent: Types.ObjectId | null;
  ancestors: ICategoryAncestor[];
  level: number;
  image?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ancestorSchema = new Schema<ICategoryAncestor>(
  {
    _id: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true },
    nameBn: { type: String },
    slug: { type: String, required: true },
  },
  { _id: false }
);

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    nameBn: { type: String, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    ancestors: { type: [ancestorSchema], default: [] },
    level: { type: Number, default: 0, min: 0 },
    image: { type: String, trim: true },
    description: { type: String, trim: true, maxlength: 500 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ parent: 1, sortOrder: 1 });
categorySchema.index({ 'ancestors._id': 1 });
categorySchema.index({ isActive: 1 });

export const Category: Model<ICategory> = mongoose.model<ICategory>('Category', categorySchema);
