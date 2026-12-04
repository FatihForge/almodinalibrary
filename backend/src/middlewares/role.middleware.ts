import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

export const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }
  if (req.user.role !== 'admin') {
    return next(new ApiError(403, 'Access denied'));
  }
  next();
};
