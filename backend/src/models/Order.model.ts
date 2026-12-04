import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type DeliveryZone = 'shop_pickup' | 'kushtia' | 'outside_kushtia';
export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket';
export type PaymentStatus = 'pending' | 'submitted' | 'verified' | 'failed' | 'refunded';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface IOrderCustomerInfo {
  name: string;
  phone: string;
  email?: string;
  district: string;
  upazila?: string;
  addressLine: string;
  note?: string;
}

export interface IOrderItem {
  product: Types.ObjectId;
  title: string;
  titleBn?: string;
  slug: string;
  image?: string;
  variantId?: Types.ObjectId;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface IPaymentDetails {
  senderNumber?: string;
  senderLastDigits?: string;
  transactionId?: string;
  paidAmount?: number;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  note?: string;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  note?: string;
  updatedBy?: Types.ObjectId;
  updatedAt: Date;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  orderNumber: string;
  user: Types.ObjectId | null;
  customerInfo: IOrderCustomerInfo;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  items: IOrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentDetails?: IPaymentDetails;
  orderStatus: OrderStatus;
  statusHistory: IOrderStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    titleBn: { type: String },
    slug: { type: String, required: true },
    image: { type: String },
    variantId: { type: Schema.Types.ObjectId },
    variantName: { type: String },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      required: true,
    },
    note: { type: String, trim: true, maxlength: 300 },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    customerInfo: {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      phone: { type: String, required: true, trim: true, maxlength: 20 },
      email: { type: String, trim: true, lowercase: true, maxlength: 120 },
      district: { type: String, required: true, trim: true, maxlength: 80 },
      upazila: { type: String, trim: true, maxlength: 80 },
      addressLine: { type: String, required: true, trim: true, maxlength: 300 },
      note: { type: String, trim: true, maxlength: 500 },
    },
    deliveryZone: {
      type: String,
      enum: ['shop_pickup', 'kushtia', 'outside_kushtia'],
      required: true,
    },
    deliveryCharge: { type: Number, required: true, min: 0 },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, uppercase: true, trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['cod', 'bkash', 'nagad', 'rocket'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'submitted', 'verified', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentDetails: {
      senderNumber: { type: String, trim: true, maxlength: 20 },
      senderLastDigits: { type: String, trim: true, maxlength: 10 },
      transactionId: { type: String, trim: true, maxlength: 80 },
      paidAmount: { type: Number, min: 0 },
      verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      verifiedAt: { type: Date },
      note: { type: String, trim: true, maxlength: 300 },
    },
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

orderSchema.index({ orderNumber: 1, 'customerInfo.phone': 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });

export const Order: Model<IOrder> = mongoose.model<IOrder>('Order', orderSchema);
