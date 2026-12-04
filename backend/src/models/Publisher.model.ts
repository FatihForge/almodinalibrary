import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IPublisher extends Document {
  _id: Types.ObjectId;
  name: string;
  nameBn?: string;
  slug: string;
  description?: string;
  logo?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const publisherSchema = new Schema<IPublisher>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    nameBn: { type: String, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 2000 },
    logo: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

publisherSchema.index({ name: 'text', nameBn: 'text' });

export const Publisher: Model<IPublisher> = mongoose.model<IPublisher>(
  'Publisher',
  publisherSchema
);
