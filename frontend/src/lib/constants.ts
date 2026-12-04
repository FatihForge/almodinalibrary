export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_URL || 'http://localhost:5000';

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '8801700000000';

export const KUSHTIA_UPAZILAS = [
  'Kushtia Sadar',
  'Kumarkhali',
  'Khoksa',
  'Mirpur',
  'Bheramara',
  'Daulatpur',
] as const;

export const BD_DISTRICTS = [
  'Kushtia',
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Khulna',
  'Sylhet',
  'Rangpur',
  'Barishal',
  'Mymensingh',
  'Jashore',
  'Jhenaidah',
  'Chuadanga',
  'Meherpur',
  'Magura',
  'Narail',
  'Pabna',
  'Bogra',
  'Cumilla',
  'Gazipur',
  'Narayanganj',
  'Tangail',
  'Faridpur',
  'Dinajpur',
  'Cox\'s Bazar',
] as const;

export const PRODUCT_TYPE_LABELS: Record<string, string> = {
  book: 'বই',
  educational_accessory: 'শিক্ষা উপকরণ',
  perfume: 'Perfume',
  perfume_ator: 'Perfume',
  chocolate: 'Chocolates',
  accessory: 'Accessories',
  gift_item: 'Show Pieces & Gifts',
  kids_item: 'Kids Item',
  food_item: 'Food Item',
  other: 'Other',
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
