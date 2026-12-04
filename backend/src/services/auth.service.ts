import crypto from 'crypto';
import { Types } from 'mongoose';
import { IUser, User } from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { normalizeBdPhone } from '../utils/orderNumber';
import { comparePassword, hashPassword } from '../utils/password';

const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

const sanitizeUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  phone: user.phone,
  email: user.email,
  role: user.role,
  addresses: user.addresses,
  wishlist: user.wishlist,
  createdAt: user.createdAt,
});

const issueTokens = async (user: IUser) => {
  const payload = { userId: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken };
};

export const registerUser = async (input: {
  name: string;
  phone: string;
  email?: string;
  password: string;
}) => {
  const phone = normalizeBdPhone(input.phone);
  const email = input.email ? input.email.trim().toLowerCase() : undefined;

  const existingPhone = await User.findOne({ phone });
  if (existingPhone) {
    throw new ApiError(409, 'An account with this phone number already exists');
  }

  if (email) {
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      throw new ApiError(409, 'An account with this email already exists');
    }
  }

  const passwordHash = await hashPassword(input.password);
  const user = await User.create({
    name: input.name,
    phone,
    ...(email ? { email } : {}),
    passwordHash,
    role: 'customer',
  });

  const tokens = await issueTokens(user);
  return { user: sanitizeUser(user), ...tokens };
};

export const loginUser = async (input: { identifier: string; password: string }) => {
  const raw = input.identifier.trim();
  const isEmail = raw.includes('@');
  const query = isEmail
    ? { email: raw.toLowerCase() }
    : { phone: normalizeBdPhone(raw) };

  const user = await User.findOne(query).select('+passwordHash +refreshTokenHash');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been suspended. Please contact support.');
  }

  const matched = await comparePassword(input.password, user.passwordHash);
  if (!matched) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const tokens = await issueTokens(user);
  return { user: sanitizeUser(user), ...tokens };
};

export const refreshAuthTokens = async (refreshToken: string) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.userId).select('+refreshTokenHash');
  if (!user || user.isBlocked || !user.refreshTokenHash) {
    throw new ApiError(401, 'Invalid refresh session');
  }

  if (hashToken(refreshToken) !== user.refreshTokenHash) {
    throw new ApiError(401, 'Refresh token mismatch');
  }

  const tokens = await issueTokens(user);
  return { user: sanitizeUser(user), ...tokens };
};

export const logoutUser = async (userId: string): Promise<void> => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};

export const getUserProfile = async (userId: string) => {
  const user = await User.findById(userId).populate(
    'wishlist',
    'title titleBn slug price discountPrice images stock'
  );
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return sanitizeUser(user);
};

export const toggleWishlistItem = async (userId: string, productId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const objectId = new Types.ObjectId(productId);
  const exists = user.wishlist.some((id) => id.equals(objectId));

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => !id.equals(objectId));
  } else {
    user.wishlist.push(objectId);
  }

  await user.save();
  return { added: !exists, wishlist: user.wishlist };
};
