import { apiRequest } from './api';
import {
  AuthPayload,
  AuthUser,
  Author,
  Banner,
  BookLookupSuggestion,
  Cart,
  CategoryNode,
  Coupon,
  DashboardStats,
  DeliveryZone,
  Order,
  OrderCustomerInfo,
  OrderInvoice,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductSummary,
  Publisher,
  Review,
  ShopSettings,
  UserAddress,
} from '@/types/api.types';

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  productType?: string;
  author?: string;
  publisher?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  inStock?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'bestseller' | 'rating';
}

export const authApi = {
  register: (payload: { name: string; phone: string; email?: string; password: string }) =>
    apiRequest<AuthPayload>('/auth/register', { method: 'POST', body: payload, skipAuthRefresh: true }),

  login: (payload: { identifier: string; password: string }) =>
    apiRequest<AuthPayload>('/auth/login', { method: 'POST', body: payload, skipAuthRefresh: true }),

  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),

  getMe: () => apiRequest<AuthUser>('/auth/me', { cache: 'no-store' }),

  updateProfile: (payload: { name?: string; email?: string }) =>
    apiRequest<AuthUser>('/auth/me', { method: 'PATCH', body: payload }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<void>('/auth/change-password', { method: 'PATCH', body: payload }),

  addAddress: (payload: Omit<UserAddress, '_id'>) =>
    apiRequest<UserAddress[]>('/auth/addresses', { method: 'POST', body: payload }),

  removeAddress: (id: string) =>
    apiRequest<UserAddress[]>(`/auth/addresses/${id}`, { method: 'DELETE' }),

  toggleWishlist: (productId: string) =>
    apiRequest<{ added: boolean; wishlist: string[] }>(`/auth/wishlist/${productId}`, {
      method: 'POST',
    }),
};

export const catalogApi = {
  getCategoryTree: () =>
    apiRequest<CategoryNode[]>('/categories', { params: { format: 'tree' } }),

  getCategoriesFlat: () =>
    apiRequest<CategoryNode[]>('/categories', { params: { format: 'flat' } }),

  getCategoryBySlug: (slug: string) =>
    apiRequest<{ category: CategoryNode; children: CategoryNode[] }>(`/categories/${slug}`),

  getAuthors: (search?: string) =>
    apiRequest<Author[]>('/authors', { params: { search } }),

  getPublishers: (search?: string) =>
    apiRequest<Publisher[]>('/publishers', { params: { search } }),

  getProducts: (params: ProductQueryParams = {}) =>
    apiRequest<ProductSummary[]>('/products', { params: { ...params } }),

  getProductBySlug: (slug: string) =>
    apiRequest<{ product: Product; relatedProducts: ProductSummary[] }>(`/products/${slug}`),

  getProductReviews: (productId: string, page = 1) =>
    apiRequest<Review[]>(`/products/${productId}/reviews`, { params: { page, limit: 10 } }),

  submitReview: (productId: string, payload: { rating: number; comment?: string }) =>
    apiRequest<Review>(`/products/${productId}/reviews`, { method: 'POST', body: payload }),
};

export const cartApi = {
  getCart: () => apiRequest<Cart>('/cart', { withGuestToken: true, cache: 'no-store' }),

  addItem: (payload: { productId: string; variantId?: string; quantity?: number }) =>
    apiRequest<Cart>('/cart/items', { method: 'POST', body: payload, withGuestToken: true }),

  updateItem: (itemId: string, quantity: number) =>
    apiRequest<Cart>(`/cart/items/${itemId}`, {
      method: 'PATCH',
      body: { quantity },
      withGuestToken: true,
    }),

  removeItem: (itemId: string) =>
    apiRequest<Cart>(`/cart/items/${itemId}`, { method: 'DELETE', withGuestToken: true }),

  clearCart: () => apiRequest<void>('/cart', { method: 'DELETE', withGuestToken: true }),
};

export const orderApi = {
  createOrder: (payload: {
    customerInfo: OrderCustomerInfo;
    deliveryZone: DeliveryZone;
    items: Array<{ productId: string; variantId?: string; quantity: number }>;
    couponCode?: string;
    paymentMethod: PaymentMethod;
    paymentDetails?: {
      senderNumber?: string;
      senderLastDigits?: string;
      transactionId?: string;
      paidAmount?: number;
    };
  }) => apiRequest<Order>('/orders', { method: 'POST', body: payload, withGuestToken: true }),

  trackOrder: (payload: { orderNumber: string; phone: string }) =>
    apiRequest<Order>('/orders/track', { method: 'POST', body: payload }),

  getMyOrders: (page = 1) =>
    apiRequest<Order[]>('/orders/my', { params: { page, limit: 10 }, cache: 'no-store' }),

  getMyOrderById: (id: string) =>
    apiRequest<Order>(`/orders/my/${id}`, { cache: 'no-store' }),
};

export const storefrontApi = {
  getBanners: (position?: 'hero' | 'promo') =>
    apiRequest<Banner[]>('/banners', { params: { position } }),

  getPublicSettings: () => apiRequest<ShopSettings>('/settings/public'),

  validateCoupon: (payload: { code: string; subtotal: number }) =>
    apiRequest<{
      code: string;
      discountType: 'percentage' | 'fixed';
      value: number;
      discount: number;
    }>('/coupons/validate', { method: 'POST', body: payload }),
};

export const adminApi = {
  getDashboard: () => apiRequest<DashboardStats>('/admin/dashboard', { cache: 'no-store' }),

  lookupBooks: (q: string, maxResults = 10) =>
    apiRequest<BookLookupSuggestion[]>('/admin/books/lookup', { params: { q, maxResults } }),

  uploadImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    return apiRequest<Array<{ url: string; storage: 'cloudinary' | 'local' }>>('/admin/upload', {
      method: 'POST',
      body: formData,
    });
  },

  // Categories
  getCategories: (format: 'tree' | 'flat' = 'tree') =>
    apiRequest<CategoryNode[]>('/admin/categories', { params: { format }, cache: 'no-store' }),
  createCategory: (payload: Record<string, unknown>) =>
    apiRequest<CategoryNode>('/admin/categories', { method: 'POST', body: payload }),
  updateCategory: (id: string, payload: Record<string, unknown>) =>
    apiRequest<CategoryNode>(`/admin/categories/${id}`, { method: 'PATCH', body: payload }),
  deleteCategory: (id: string) =>
    apiRequest<void>(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Authors & Publishers
  createAuthor: (payload: Record<string, unknown>) =>
    apiRequest<Author>('/admin/authors', { method: 'POST', body: payload }),
  updateAuthor: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Author>(`/admin/authors/${id}`, { method: 'PATCH', body: payload }),
  deleteAuthor: (id: string) =>
    apiRequest<void>(`/admin/authors/${id}`, { method: 'DELETE' }),

  createPublisher: (payload: Record<string, unknown>) =>
    apiRequest<Publisher>('/admin/publishers', { method: 'POST', body: payload }),
  updatePublisher: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Publisher>(`/admin/publishers/${id}`, { method: 'PATCH', body: payload }),
  deletePublisher: (id: string) =>
    apiRequest<void>(`/admin/publishers/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: (params: ProductQueryParams = {}) =>
    apiRequest<Product[]>('/admin/products', { params: { ...params }, cache: 'no-store' }),
  getProductById: (id: string) =>
    apiRequest<Product>(`/admin/products/${id}`, { cache: 'no-store' }),
  createProduct: (payload: Record<string, unknown>) =>
    apiRequest<Product>('/admin/products', { method: 'POST', body: payload }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Product>(`/admin/products/${id}`, { method: 'PATCH', body: payload }),
  updateStock: (id: string, payload: { stock: number; variantId?: string }) =>
    apiRequest<Product>(`/admin/products/${id}/stock`, { method: 'PATCH', body: payload }),
  deleteProduct: (id: string) =>
    apiRequest<void>(`/admin/products/${id}`, { method: 'DELETE' }),

  // Orders & Invoice
  getOrders: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<Order[]>('/admin/orders', { params, cache: 'no-store' }),
  getOrderById: (id: string) =>
    apiRequest<Order>(`/admin/orders/${id}`, { cache: 'no-store' }),
  updateOrderStatus: (id: string, payload: { orderStatus: OrderStatus; note?: string }) =>
    apiRequest<Order>(`/admin/orders/${id}/status`, { method: 'PATCH', body: payload }),
  updatePaymentStatus: (id: string, payload: { paymentStatus: PaymentStatus; note?: string }) =>
    apiRequest<Order>(`/admin/orders/${id}/payment`, { method: 'PATCH', body: payload }),
  getOrderInvoice: (id: string) =>
    apiRequest<OrderInvoice>(`/admin/orders/${id}/invoice`, { cache: 'no-store' }),

  // Users, Coupons, Reviews, Banners, Settings
  getUsers: (params: { page?: number; search?: string } = {}) =>
    apiRequest<Array<{ _id: string; name: string; phone: string; email?: string; isBlocked: boolean; createdAt: string }>>('/admin/users', { params, cache: 'no-store' }),
  toggleUserBlock: (id: string, isBlocked: boolean) =>
    apiRequest<{ id: string; isBlocked: boolean }>(`/admin/users/${id}/block`, {
      method: 'PATCH',
      body: { isBlocked },
    }),

  getCoupons: () => apiRequest<Coupon[]>('/admin/coupons', { cache: 'no-store' }),
  createCoupon: (payload: Record<string, unknown>) =>
    apiRequest<Coupon>('/admin/coupons', { method: 'POST', body: payload }),
  updateCoupon: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Coupon>(`/admin/coupons/${id}`, { method: 'PATCH', body: payload }),
  deleteCoupon: (id: string) =>
    apiRequest<void>(`/admin/coupons/${id}`, { method: 'DELETE' }),

  getReviews: (page = 1) =>
    apiRequest<Review[]>('/admin/reviews', { params: { page, limit: 20 }, cache: 'no-store' }),
  toggleReviewApproval: (id: string, isApproved: boolean) =>
    apiRequest<Review>(`/admin/reviews/${id}`, { method: 'PATCH', body: { isApproved } }),
  deleteReview: (id: string) =>
    apiRequest<void>(`/admin/reviews/${id}`, { method: 'DELETE' }),

  getBanners: () => apiRequest<Banner[]>('/admin/banners', { cache: 'no-store' }),
  createBanner: (payload: Record<string, unknown>) =>
    apiRequest<Banner>('/admin/banners', { method: 'POST', body: payload }),
  updateBanner: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Banner>(`/admin/banners/${id}`, { method: 'PATCH', body: payload }),
  deleteBanner: (id: string) =>
    apiRequest<void>(`/admin/banners/${id}`, { method: 'DELETE' }),

  updateSettings: (payload: Record<string, unknown>) =>
    apiRequest<ShopSettings>('/admin/settings', { method: 'PATCH', body: payload }),
};
