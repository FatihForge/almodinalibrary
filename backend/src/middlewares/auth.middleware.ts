import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { verifyAccessToken } from '../utils/jwt';

const extractBearerToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    return token || null;
  }
  return null;
};

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select('name phone email role isBlocked');

    if (!user || user.isBlocked) {
      return next(new ApiError(401, 'Authentication failed'));
    }

    req.user = {
      _id: user._id,
      id: user._id.toString(),
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
    };

    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired authentication token'));
  }
};

export const optionalAuthenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next();
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select('name phone email role isBlocked');

    if (user && !user.isBlocked) {
      req.user = {
        _id: user._id,
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      };
    }
    next();
  } catch {
    // Guest flow continues even if optional token is stale
    next();
  }
};
