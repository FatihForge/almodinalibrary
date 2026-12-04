import rateLimit from 'express-rate-limit';

const buildLimiter = (windowMs: number, max: number, message: string) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

export const generalLimiter = buildLimiter(
  15 * 60 * 1000,
  250,
  'Too many requests. Please try again later.'
);

export const authLimiter = buildLimiter(
  15 * 60 * 1000,
  10,
  'Too many authentication attempts. Please try again after 15 minutes.'
);

export const orderLimiter = buildLimiter(
  15 * 60 * 1000,
  15,
  'Too many order requests. Please try again later.'
);

export const lookupLimiter = buildLimiter(
  15 * 60 * 1000,
  40,
  'Too many lookup requests. Please slow down.'
);
