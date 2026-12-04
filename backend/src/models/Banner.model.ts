import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IBanner extends Document {
  _id: Types.ObjectId;
  title: string;
  titleBn?: string;
  subtitle?: string;
  image: string;
  linkUrl?: string;
  position: 'hero' | 'promo';
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    titleBn: { type: String, trim: true, maxlength: 150 },
    subtitle: { type: String, trim: true, maxlength: 250 },
    image: { type: String, required: true, trim: true },
    linkUrl: { type: String, trim: true, maxlength: 300 },
    position: { type: String, enum: ['hero', 'promo'], default: 'hero' },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bannerSchema.index({ position: 1, isActive: 1, sortOrder: 1 });

export const Banner: Model<IBanner> = mongoose.model<IBanner>('Banner', bannerSchema);
