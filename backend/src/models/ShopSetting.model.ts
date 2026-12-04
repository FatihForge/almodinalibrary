import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IShopSetting extends Document {
  _id: Types.ObjectId;
  key: string;
  shopName: string;
  shopNameBn: string;
  address: string;
  phone: string;
  email: string;
  facebookUrl?: string;
  deliveryCharges: {
    shopPickup: number;
    kushtia: number;
    outsideKushtia: number;
  };
  paymentAccounts: {
    bkash: { number: string; accountType: string; instructions?: string };
    nagad: { number: string; accountType: string; instructions?: string };
    rocket: { number: string; accountType: string; instructions?: string };
  };
  createdAt: Date;
  updatedAt: Date;
}

const shopSettingSchema = new Schema<IShopSetting>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    shopName: { type: String, required: true, trim: true },
    shopNameBn: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    facebookUrl: { type: String, trim: true },
    deliveryCharges: {
      shopPickup: { type: Number, default: 0, min: 0 },
      kushtia: { type: Number, default: 50, min: 0 },
      outsideKushtia: { type: Number, default: 120, min: 0 },
    },
    paymentAccounts: {
      bkash: {
        number: { type: String, default: '' },
        accountType: { type: String, default: 'Personal / Send Money' },
        instructions: { type: String, default: 'Send Money করে Transaction ID এবং শেষের নম্বর দিন' },
      },
      nagad: {
        number: { type: String, default: '' },
        accountType: { type: String, default: 'Personal / Send Money' },
        instructions: { type: String, default: 'Send Money করে Transaction ID এবং শেষের নম্বর দিন' },
      },
      rocket: {
        number: { type: String, default: '' },
        accountType: { type: String, default: 'Personal / Send Money' },
        instructions: { type: String, default: 'Send Money করে Transaction ID এবং শেষের নম্বর দিন' },
      },
    },
  },
  { timestamps: true }
);

export const ShopSetting: Model<IShopSetting> = mongoose.model<IShopSetting>(
  'ShopSetting',
  shopSettingSchema
);
