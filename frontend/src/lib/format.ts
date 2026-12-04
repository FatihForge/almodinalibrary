import { MEDIA_BASE_URL } from './constants';

export const formatPrice = (amount: number): string => {
  return `৳${Math.round(amount).toLocaleString('en-BD')}`;
};

export const getEffectivePrice = (price: number, discountPrice?: number): number => {
  if (discountPrice !== undefined && discountPrice >= 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
};

export const getDiscountPercentage = (price: number, discountPrice?: number): number => {
  if (!discountPrice || discountPrice >= price || price <= 0) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const resolveImageUrl = (url?: string): string => {
  if (!url) return '/images/product-placeholder.svg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) {
    return url;
  }
  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${MEDIA_BASE_URL}${clean}`;
};

export const resolveMediaUrl = resolveImageUrl;

/**
 * Returns Rokomari-style natural hybrid category label:
 * Literary & Educational categories display in natural Bangla; modern shop items stay crisp English.
 */
const ENGLISH_PREFERRED_SLUGS = new Set([
  'perfume',
  'perfume-mens',
  'perfume-womens',
  'perfume-ator-sub',
  'perfume-oil',
  'perfume-decant',
  'chocolates',
  'accessories',
  'show-pieces-gift-items',
  'kids-item',
  'food-item',
  'food-honey',
  'food-dates',
  'food-dry-fruits',
  'edu-geometry-box',
  'edu-file',
  'gifts-wallmate',
  'gifts-gadget',
  'gifts-calligraphy',
]);

export const getHybridCategoryLabel = (cat: {
  slug: string;
  name: string;
  nameBn?: string;
}): string => {
  if (ENGLISH_PREFERRED_SLUGS.has(cat.slug)) {
    return cat.name;
  }
  return cat.nameBn || cat.name;
};
