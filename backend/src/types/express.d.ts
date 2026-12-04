import { Types } from 'mongoose';

export interface AuthenticatedUser {
  _id: Types.ObjectId;
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'customer' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
