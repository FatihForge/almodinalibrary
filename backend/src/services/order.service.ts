import { Types } from 'mongoose';
import { Coupon } from '../models/Coupon.model';
import {
  DeliveryZone,
  IOrder,
  IOrderItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../models/Order.model';
import { Product } from '../models/Product.model';
import { ApiError } from '../utils/ApiError';
import { generateOrderNumber, normalizeBdPhone } from '../utils/orderNumber';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination';
import { validateAndComputeCoupon } from './coupon.service';
import { getOrCreateShopSetting } from './setting.service';

interface StockReservation {
  productId: Types.ObjectId;
  variantId?: Types.ObjectId;
  quantity: number;
}

const rollbackStockReservations = async (reservations: StockReservation[]): Promise<void> => {
  for (const res of reservations) {
    if (res.variantId) {
      await Product.updateOne(
        { _id: res.productId, 'variants._id': res.variantId },
        { $inc: { 'variants.$.stock': res.quantity, stock: res.quantity, soldCount: -res.quantity } }
      );
    } else {
      await Product.updateOne(
        { _id: res.productId },
        { $inc: { stock: res.quantity, soldCount: -res.quantity } }
      );
    }
  }
};

const getDeliveryChargeForZone = async (zone: DeliveryZone): Promise<number> => {
  const settings = await getOrCreateShopSetting();
  if (zone === 'shop_pickup') return settings.deliveryCharges.shopPickup;
  if (zone === 'kushtia') return settings.deliveryCharges.kushtia;
  return settings.deliveryCharges.outsideKushtia;
};

export const placeOrder = async (input: {
  userId?: string;
  customerInfo: {
    name: string;
    phone: string;
    email?: string;
    district: string;
    upazila?: string;
    addressLine: string;
    note?: string;
  };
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
}): Promise<IOrder> => {
  const reservations: StockReservation[] = [];
  const orderItems: IOrderItem[] = [];
  let subtotal = 0;

  try {
    for (const reqItem of input.items) {
      const product = await Product.findOne({ _id: reqItem.productId, isActive: true });
      if (!product) {
        throw new ApiError(404, 'One or more products are unavailable');
      }

      let unitPrice = product.discountPrice ?? product.price;
      let variantName: string | undefined;
      let variantObjectId: Types.ObjectId | undefined;

      if (reqItem.variantId) {
        const variant = product.variants.find((v) => v._id.toString() === reqItem.variantId);
        if (!variant) {
          throw new ApiError(404, `Selected variant for ${product.title} not found`);
        }
        variantObjectId = variant._id;
        variantName = variant.name;
        unitPrice = variant.discountPrice ?? variant.price;

        const updated = await Product.findOneAndUpdate(
          {
            _id: product._id,
            variants: { $elemMatch: { _id: variant._id, stock: { $gte: reqItem.quantity } } },
          },
          {
            $inc: {
              'variants.$.stock': -reqItem.quantity,
              stock: -reqItem.quantity,
              soldCount: reqItem.quantity,
            },
          }
        );
        if (!updated) {
          throw new ApiError(400, `Insufficient stock for ${product.title} (${variant.name})`);
        }
      } else {
        const updated = await Product.findOneAndUpdate(
          { _id: product._id, stock: { $gte: reqItem.quantity } },
          { $inc: { stock: -reqItem.quantity, soldCount: reqItem.quantity } }
        );
        if (!updated) {
          throw new ApiError(400, `Insufficient stock for ${product.title}`);
        }
      }

      reservations.push({
        productId: product._id,
        variantId: variantObjectId,
        quantity: reqItem.quantity,
      });

      const lineSubtotal = unitPrice * reqItem.quantity;
      subtotal += lineSubtotal;

      orderItems.push({
        product: product._id,
        title: product.title,
        titleBn: product.titleBn,
        slug: product.slug,
        image: product.images[0],
        variantId: variantObjectId,
        variantName,
        unitPrice,
        quantity: reqItem.quantity,
        subtotal: lineSubtotal,
      });
    }

    let discount = 0;
    let appliedCouponCode: string | undefined;
    if (input.couponCode) {
      const couponResult = await validateAndComputeCoupon(input.couponCode, subtotal);
      discount = couponResult.discount;
      appliedCouponCode = couponResult.coupon.code;
      await Coupon.updateOne({ _id: couponResult.coupon._id }, { $inc: { usedCount: 1 } });
    }

    const deliveryCharge = await getDeliveryChargeForZone(input.deliveryZone);
    const totalAmount = Math.max(0, subtotal - discount + deliveryCharge);
    const normalizedPhone = normalizeBdPhone(input.customerInfo.phone);

    const paymentStatus: PaymentStatus =
      input.paymentMethod === 'cod' ? 'pending' : 'submitted';

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: input.userId ? new Types.ObjectId(input.userId) : null,
      customerInfo: {
        ...input.customerInfo,
        phone: normalizedPhone,
        email: input.customerInfo.email || undefined,
      },
      deliveryZone: input.deliveryZone,
      deliveryCharge,
      items: orderItems,
      subtotal,
      discount,
      couponCode: appliedCouponCode,
      totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      paymentDetails: input.paymentDetails
        ? {
            ...input.paymentDetails,
            senderNumber: input.paymentDetails.senderNumber
              ? normalizeBdPhone(input.paymentDetails.senderNumber)
              : undefined,
          }
        : undefined,
      orderStatus: 'pending',
      statusHistory: [
        {
          status: 'pending',
          note: 'Order placed',
          updatedBy: input.userId ? new Types.ObjectId(input.userId) : undefined,
          updatedAt: new Date(),
        },
      ],
    });

    return order;
  } catch (err) {
    await rollbackStockReservations(reservations);
    throw err;
  }
};

export const trackOrderByNumberAndPhone = async (orderNumber: string, phone: string) => {
  const normalizedPhone = normalizeBdPhone(phone);
  const order = await Order.findOne({
    orderNumber: orderNumber.trim().toUpperCase(),
    'customerInfo.phone': normalizedPhone,
  }).select(
    'orderNumber customerInfo.name customerInfo.district deliveryZone deliveryCharge items subtotal discount couponCode totalAmount paymentMethod paymentStatus orderStatus statusHistory createdAt'
  );

  if (!order) {
    throw new ApiError(404, 'No matching order found for the given Order ID and phone number');
  }
  return order;
};

export const getUserOrders = async (userId: string, query: Record<string, unknown>) => {
  const { page, limit, skip } = getPaginationParams(query.page, query.limit, 10, 50);
  const filter = { user: new Types.ObjectId(userId) };

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  return { orders, meta: buildPaginationMeta(page, limit, total) };
};

export const listAdminOrders = async (query: Record<string, unknown>) => {
  const { page, limit, skip } = getPaginationParams(query.page, query.limit, 20, 100);
  const filter: Record<string, unknown> = {};

  if (query.orderStatus) filter.orderStatus = String(query.orderStatus);
  if (query.paymentStatus) filter.paymentStatus = String(query.paymentStatus);
  if (query.paymentMethod) filter.paymentMethod = String(query.paymentMethod);
  if (query.deliveryZone) filter.deliveryZone = String(query.deliveryZone);

  if (query.search) {
    const term = String(query.search).trim();
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customerInfo.name': regex },
      { 'customerInfo.phone': regex },
      { 'paymentDetails.transactionId': regex },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  return { orders, meta: buildPaginationMeta(page, limit, total) };
};

export const updateOrderStatusByAdmin = async (
  orderId: string,
  adminId: string,
  newStatus: OrderStatus,
  note?: string
): Promise<IOrder> => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const prevStatus = order.orderStatus;
  if (prevStatus === 'cancelled' && newStatus !== 'cancelled') {
    throw new ApiError(400, 'Cancelled order cannot be reopened');
  }

  // Restore inventory once when transitioning into cancelled
  if (newStatus === 'cancelled' && prevStatus !== 'cancelled') {
    const reservations: StockReservation[] = order.items.map((item) => ({
      productId: item.product,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
    await rollbackStockReservations(reservations);
  }

  order.orderStatus = newStatus;
  order.statusHistory.push({
    status: newStatus,
    note,
    updatedBy: new Types.ObjectId(adminId),
    updatedAt: new Date(),
  });

  if (newStatus === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'verified';
  }

  await order.save();
  return order;
};

export const updatePaymentStatusByAdmin = async (
  orderId: string,
  adminId: string,
  paymentStatus: PaymentStatus,
  note?: string
): Promise<IOrder> => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.paymentStatus = paymentStatus;
  order.paymentDetails = {
    ...(order.paymentDetails || {}),
    verifiedBy: new Types.ObjectId(adminId),
    verifiedAt: new Date(),
    ...(note ? { note } : {}),
  };

  await order.save();
  return order;
};

export const getOrderInvoice = async (orderId: string) => {
  const [order, shopSetting] = await Promise.all([
    Order.findById(orderId).lean(),
    getOrCreateShopSetting(),
  ]);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  return {
    invoiceNumber: `INV-${order.orderNumber}`,
    issuedAt: order.createdAt,
    shop: {
      name: shopSetting.shopName,
      nameBn: shopSetting.shopNameBn,
      address: shopSetting.address,
      phone: shopSetting.phone,
      email: shopSetting.email,
    },
    order,
  };
};
