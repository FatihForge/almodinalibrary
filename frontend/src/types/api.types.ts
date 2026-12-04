export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export type UserRole = 'customer' | 'admin';

export interface UserAddress {
  _id?: string;
  label?: string;
  recipientName: string;
  phone: string;
  district: string;
  upazila?: string;
  addressLine: string;
  isDefault: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  addresses?: UserAddress[];
  wishlist?: Array<string | ProductSummary>;
  createdAt?: string;
}

export interface AuthPayload {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface CategoryAncestor {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
}

export interface CategoryNode {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  parent: string | null;
  ancestors?: CategoryAncestor[];
  level: number;
  image?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  children: CategoryNode[];
}

export interface Author {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  bio?: string;
  image?: string;
  isActive: boolean;
}

export interface Publisher {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  description?: string;
  logo?: string;
  isActive: boolean;
}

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

export interface ProductVariant {
  _id: string;
  name: string;
  nameBn?: string;
  sku?: string;
  price: number;
  discountPrice?: number;
  stock: number;
}

export interface BookDetails {
  author?: Author | string;
  authorName?: string;
  publisher?: Publisher | string;
  publisherName?: string;
  isbn?: string;
  edition?: string;
  pages?: number;
  language?: string;
  coverType?: 'hardcover' | 'paperback' | 'other';
  publishedYear?: string;
  googleBookId?: string;
}

export interface ProductSummary {
  _id: string;
  title: string;
  titleBn?: string;
  slug: string;
  price: number;
  discountPrice?: number;
  images: string[];
  stock: number;
  ratingsAverage?: number;
  ratingsCount?: number;
  productType?: ProductType;
  variants?: ProductVariant[];
  bookDetails?: BookDetails;
  category?: { _id: string; name: string; nameBn?: string; slug: string };
}

export interface Product extends ProductSummary {
  sku?: string;
  productType: ProductType;
  category: {
    _id: string;
    name: string;
    nameBn?: string;
    slug: string;
    ancestors?: CategoryAncestor[];
  };
  categories: string[];
  lowStockThreshold: number;
  shortDescription?: string;
  description?: string;
  tags: string[];
  variants: ProductVariant[];
  isFeatured: boolean;
  isActive: boolean;
  soldCount: number;
  ratingsAverage: number;
  ratingsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  _id: string;
  product: ProductSummary & { isActive?: boolean };
  variantId?: string;
  quantity: number;
}

export interface Cart {
  _id: string;
  user?: string;
  guestToken?: string;
  items: CartItem[];
}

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

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  email?: string;
  district: string;
  upazila?: string;
  addressLine: string;
  note?: string;
}

export interface OrderItem {
  product: string;
  title: string;
  titleBn?: string;
  slug: string;
  image?: string;
  variantId?: string;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | null;
  customerInfo: OrderCustomerInfo;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentDetails?: {
    senderNumber?: string;
    senderLastDigits?: string;
    transactionId?: string;
    paidAmount?: number;
    verifiedAt?: string;
    note?: string;
  };
  orderStatus: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    note?: string;
    updatedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  user: { _id: string; name: string; phone?: string };
  product: string | { _id: string; title: string; titleBn?: string; slug: string };
  rating: number;
  comment?: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Banner {
  _id: string;
  title: string;
  titleBn?: string;
  subtitle?: string;
  image: string;
  linkUrl?: string;
  position: 'hero' | 'promo';
  sortOrder: number;
  isActive: boolean;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  startsAt?: string;
  expiresAt: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}

export interface ShopSettings {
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
}

export interface BookLookupSuggestion {
  source: 'google_books' | 'open_library';
  googleBookId?: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  pageCount?: number;
  isbn10?: string;
  isbn13?: string;
  language?: string;
  categories: string[];
  coverImageUrl?: string;
}

export interface DashboardStats {
  counts: {
    totalProducts: number;
    activeProducts: number;
    totalCustomers: number;
    totalOrders: number;
    todayOrders: number;
  };
  revenue: {
    totalRevenue: number;
    verifiedRevenue: number;
  };
  statusBreakdown: Record<string, number>;
  lowStockProducts: Array<{
    _id: string;
    title: string;
    titleBn?: string;
    slug: string;
    stock: number;
    lowStockThreshold: number;
    productType: ProductType;
  }>;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    customerInfo: { name: string; phone: string };
    totalAmount: number;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
  }>;
}

export interface OrderInvoice {
  invoiceNumber: string;
  issuedAt: string;
  shop: {
    name: string;
    nameBn: string;
    address: string;
    phone: string;
    email: string;
  };
  order: Order;
}
