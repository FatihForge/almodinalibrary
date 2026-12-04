import { Types } from 'mongoose';
import { Cart, ICart } from '../models/Cart.model';
import { Product } from '../models/Product.model';
import { ApiError } from '../utils/ApiError';

export interface CartIdentity {
  userId?: string;
  guestToken?: string;
}

const findOrCreateCart = async (identity: CartIdentity): Promise<ICart> => {
  if (identity.userId) {
    let cart = await Cart.findOne({ user: new Types.ObjectId(identity.userId) });
    if (!cart) {
      cart = await Cart.create({ user: new Types.ObjectId(identity.userId), items: [] });
    }
    return cart;
  }

  if (identity.guestToken) {
    let cart = await Cart.findOne({ guestToken: identity.guestToken });
    if (!cart) {
      cart = await Cart.create({ guestToken: identity.guestToken, items: [] });
    }
    return cart;
  }

  throw new ApiError(400, 'Login or provide X-Guest-Token header to use cart');
};

export const getPopulatedCart = async (identity: CartIdentity) => {
  const cart = await findOrCreateCart(identity);
  await cart.populate(
    'items.product',
    'title titleBn slug price discountPrice stock images variants isActive'
  );
  return cart;
};

export const addItemToCart = async (
  identity: CartIdentity,
  input: { productId: string; variantId?: string; quantity: number }
) => {
  const product = await Product.findOne({ _id: input.productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  let availableStock = product.stock;
  if (input.variantId) {
    const variant = product.variants.find((v) => v._id.toString() === input.variantId);
    if (!variant) {
      throw new ApiError(404, 'Product variant not found');
    }
    availableStock = variant.stock;
  }

  if (availableStock < input.quantity) {
    throw new ApiError(400, 'Requested quantity exceeds available stock');
  }

  const cart = await findOrCreateCart(identity);
  const existing = cart.items.find(
    (item) =>
      item.product.toString() === input.productId &&
      (item.variantId?.toString() || undefined) === input.variantId
  );

  if (existing) {
    const newQty = existing.quantity + input.quantity;
    if (newQty > availableStock) {
      throw new ApiError(400, 'Requested quantity exceeds available stock');
    }
    existing.quantity = newQty;
  } else {
    cart.items.push({
      _id: new Types.ObjectId(),
      product: product._id,
      ...(input.variantId ? { variantId: new Types.ObjectId(input.variantId) } : {}),
      quantity: input.quantity,
    });
  }

  await cart.save();
  return getPopulatedCart(identity);
};

export const updateCartItemQuantity = async (
  identity: CartIdentity,
  itemId: string,
  quantity: number
) => {
  const cart = await findOrCreateCart(identity);
  const item = cart.items.find((i) => i._id.toString() === itemId);
  if (!item) {
    throw new ApiError(404, 'Cart item not found');
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
  } else {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'Product is no longer available');
    }
    const availableStock = item.variantId
      ? product.variants.find((v) => v._id.equals(item.variantId!))?.stock ?? 0
      : product.stock;

    if (quantity > availableStock) {
      throw new ApiError(400, 'Requested quantity exceeds available stock');
    }
    item.quantity = quantity;
  }

  await cart.save();
  return getPopulatedCart(identity);
};

export const removeCartItem = async (identity: CartIdentity, itemId: string) => {
  const cart = await findOrCreateCart(identity);
  const initialLen = cart.items.length;
  cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
  if (cart.items.length === initialLen) {
    throw new ApiError(404, 'Cart item not found');
  }
  await cart.save();
  return getPopulatedCart(identity);
};

export const clearCart = async (identity: CartIdentity): Promise<void> => {
  if (identity.userId) {
    await Cart.findOneAndUpdate({ user: new Types.ObjectId(identity.userId) }, { items: [] });
  } else if (identity.guestToken) {
    await Cart.findOneAndUpdate({ guestToken: identity.guestToken }, { items: [] });
  }
};
