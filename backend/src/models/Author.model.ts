import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IAuthor extends Document {
  _id: Types.ObjectId;
  name: string;
  nameBn?: string;
  slug: string;
  bio?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const authorSchema = new Schema<IAuthor>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    nameBn: { type: String, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    bio: { type: String, trim: true, maxlength: 2000 },
    image: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

authorSchema.index({ name: 'text', nameBn: 'text' });

export const Author: Model<IAuthor> = mongoose.model<IAuthor>('Author', authorSchema);
