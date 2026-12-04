import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IAddress {
  _id?: Types.ObjectId;
  label?: string;
  recipientName: string;
  phone: string;
  district: string;
  upazila?: string;
  addressLine: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  isBlocked: boolean;
  addresses: IAddress[];
  wishlist: Types.ObjectId[];
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    label: { type: String, trim: true, maxlength: 50 },
    recipientName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    district: { type: String, required: true, trim: true, maxlength: 80 },
    upazila: { type: String, trim: true, maxlength: 80 },
    addressLine: { type: String, required: true, trim: true, maxlength: 300 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    isBlocked: { type: Boolean, default: false },
    addresses: { type: [addressSchema], default: [] },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    refreshTokenHash: { type: String, select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isBlocked: 1 });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
