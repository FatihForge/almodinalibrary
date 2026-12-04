import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayloadData {
  userId: string;
  role: 'customer' | 'admin';
}

export const signAccessToken = (payload: JwtPayloadData): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
  });
};

export const signRefreshToken = (payload: JwtPayloadData): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
  });
};

export const verifyAccessToken = (token: string): JwtPayloadData => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayloadData;
};

export const verifyRefreshToken = (token: string): JwtPayloadData => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayloadData;
};
