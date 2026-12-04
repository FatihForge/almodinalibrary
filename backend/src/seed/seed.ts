import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { Category, ICategory } from '../models/Category.model';
import { User } from '../models/User.model';
import { createCategory } from '../services/category.service';
import { getOrCreateShopSetting } from '../services/setting.service';
import { normalizeBdPhone } from '../utils/orderNumber';
import { hashPassword } from '../utils/password';

interface SeedCategoryInput {
  name: string;
  nameBn: string;
  slug: string;
  sortOrder: number;
  children?: SeedCategoryInput[];
}

const CATEGORY_TREE: SeedCategoryInput[] = [
  {
    name: 'Books',
    nameBn: 'বই',
    slug: 'books',
    sortOrder: 1,
    children: [
      { name: 'Theoretical', nameBn: 'তাত্ত্বিক ও ইসলামিক', slug: 'books-theoretical', sortOrder: 1 },
      { name: 'General', nameBn: 'সাধারণ বই', slug: 'books-general', sortOrder: 2 },
      { name: 'Academic', nameBn: 'একাডেমিক বই', slug: 'books-academic', sortOrder: 3 },
      { name: 'Koumi', nameBn: 'কওমি কিতাব', slug: 'books-koumi', sortOrder: 4 },
      { name: 'Historical', nameBn: 'ইতিহাস', slug: 'books-historical', sortOrder: 5 },
      { name: 'Uponnash', nameBn: 'উপন্যাস', slug: 'books-uponnash', sortOrder: 6 },
      { name: 'Child', nameBn: 'শিশু-কিশোর বই', slug: 'books-child', sortOrder: 7 },
    ],
  },
  {
    name: 'Educational Accessories',
    nameBn: 'শিক্ষা উপকরণ',
    slug: 'educational-accessories',
    sortOrder: 2,
    children: [
      { name: 'Khata', nameBn: 'খাতা', slug: 'edu-khata', sortOrder: 1 },
      { name: 'Kolom', nameBn: 'কলম', slug: 'edu-kolom', sortOrder: 2 },
      { name: 'Colors', nameBn: 'রং ও কালার', slug: 'edu-colors', sortOrder: 3 },
      { name: 'Geometry Box', nameBn: 'জ্যামিতি বক্স', slug: 'edu-geometry-box', sortOrder: 4 },
      { name: 'File', nameBn: 'ফাইল ও ফোল্ডার', slug: 'edu-file', sortOrder: 5 },
    ],
  },
  {
    name: 'Perfume',
    nameBn: 'পারফিউম',
    slug: 'perfume',
    sortOrder: 3,
    children: [
      { name: "Men's Collection", nameBn: 'মেনস কালেকশন', slug: 'perfume-mens', sortOrder: 1 },
      { name: "Women's Collection", nameBn: 'উইমেনস কালেকশন', slug: 'perfume-womens', sortOrder: 2 },
      { name: 'Ator', nameBn: 'আতর', slug: 'perfume-ator-sub', sortOrder: 3 },
      { name: 'Oil Perfume', nameBn: 'অয়েল পারফিউম', slug: 'perfume-oil', sortOrder: 4 },
      { name: 'Perfume Decant', nameBn: 'পারফিউম ডিক্যান্ট', slug: 'perfume-decant', sortOrder: 5 },
    ],
  },
  {
    name: 'Chocolates',
    nameBn: 'চকলেট',
    slug: 'chocolates',
    sortOrder: 4,
  },
  {
    name: 'Accessories',
    nameBn: 'এক্সেসরিজ',
    slug: 'accessories',
    sortOrder: 5,
    children: [
      { name: 'Tupi', nameBn: 'টুপি', slug: 'accessories-tupi', sortOrder: 1 },
      { name: 'Zainamaz', nameBn: 'জায়নামাজ', slug: 'accessories-zainamaz', sortOrder: 2 },
      { name: 'Tasbih', nameBn: 'তাসবিহ', slug: 'accessories-tasbih', sortOrder: 3 },
      { name: 'Miswak', nameBn: 'মিসওয়াক', slug: 'accessories-miswak', sortOrder: 4 },
    ],
  },
  {
    name: 'Show Pieces & Gift Items',
    nameBn: 'শোপিস ও গিফট আইটেম',
    slug: 'show-pieces-gift-items',
    sortOrder: 6,
    children: [
      { name: 'Wallmate', nameBn: 'ওয়ালমেট', slug: 'gifts-wallmate', sortOrder: 1 },
      { name: 'Gadget', nameBn: 'গ্যাজেট', slug: 'gifts-gadget', sortOrder: 2 },
      { name: 'Calligraphy', nameBn: 'ক্যালিগ্রাফি', slug: 'gifts-calligraphy', sortOrder: 3 },
    ],
  },
  {
    name: 'Kids Item',
    nameBn: 'কিডস আইটেম',
    slug: 'kids-item',
    sortOrder: 7,
  },
  {
    name: 'Food Item',
    nameBn: 'ফুড আইটেম',
    slug: 'food-item',
    sortOrder: 8,
    children: [
      { name: 'Honey', nameBn: 'খাঁটি মধু', slug: 'food-honey', sortOrder: 1 },
      { name: 'Dates', nameBn: 'খেজুর', slug: 'food-dates', sortOrder: 2 },
      { name: 'Dry Fruits', nameBn: 'ড্রাই ফ্রুটস', slug: 'food-dry-fruits', sortOrder: 3 },
    ],
  },
];

const seedCategoryNode = async (
  node: SeedCategoryInput,
  parentId: string | null = null
): Promise<void> => {
  let category: ICategory | null = await Category.findOne({ slug: node.slug });
  if (!category) {
    category = await createCategory({
      name: node.name,
      nameBn: node.nameBn,
      slug: node.slug,
      parent: parentId,
      sortOrder: node.sortOrder,
      isActive: true,
    });
  }

  if (node.children?.length) {
    for (const child of node.children) {
      await seedCategoryNode(child, category._id.toString());
    }
  }
};

const runSeed = async (): Promise<void> => {
  await connectDB();

  // Migrate legacy 'perfume-ator' root category to 'perfume' if present
  const oldPerfume = await Category.findOne({ slug: 'perfume-ator' });
  const newPerfume = await Category.findOne({ slug: 'perfume' });
  if (oldPerfume && !newPerfume) {
    oldPerfume.name = 'Perfume';
    oldPerfume.nameBn = 'পারফিউম';
    oldPerfume.slug = 'perfume';
    await oldPerfume.save();
    console.log('Migrated perfume-ator -> perfume');
  }

  const adminPhone = normalizeBdPhone(env.ADMIN_PHONE);
  const existingAdmin = await User.findOne({
    $or: [{ phone: adminPhone }, { email: env.ADMIN_EMAIL.toLowerCase() }, { role: 'admin' }],
  });

  if (!existingAdmin) {
    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    await User.create({
      name: env.ADMIN_NAME,
      phone: adminPhone,
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'admin',
    });
    console.log('Admin account seeded:', env.ADMIN_EMAIL);
  } else {
    console.log('Admin account already exists, skipping');
  }

  for (const rootCat of CATEGORY_TREE) {
    await seedCategoryNode(rootCat, null);
  }
  console.log('Category tree seeded');

  await getOrCreateShopSetting();
  console.log('Default shop settings seeded');

  await disconnectDB();
};

runSeed()
  .then(() => {
    console.log('Seed completed successfully');
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await disconnectDB().catch(() => undefined);
    process.exit(1);
  });
