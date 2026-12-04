import crypto from 'crypto';

export const generateOrderNumber = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `AML-${y}${m}${d}-${rand}`;
};

export const normalizeBdPhone = (phone: string): string => {
  const digits = phone.replace(/[\s-()]/g, '');
  if (digits.startsWith('+880')) {
    return `0${digits.slice(4)}`;
  }
  if (digits.startsWith('880') && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  return digits;
};
