import { getHybridCategoryLabel } from '@/lib/format';
import { CategoryNode } from '@/types/api.types';
import {
  Baby,
  BookOpen,
  Candy,
  Crown,
  Droplets,
  Gift,
  PencilRuler,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';
import { GoldFlourish, RubElHizbBadge } from '../ui/IslamicOrnaments';

const CATEGORY_ICONS: Record<string, typeof BookOpen> = {
  books: BookOpen,
  'educational-accessories': PencilRuler,
  perfume: Droplets,
  chocolates: Candy,
  accessories: Crown,
  'show-pieces-gift-items': Gift,
  'kids-item': Baby,
  'food-item': UtensilsCrossed,
};

export function CategoryStrip({ categories }: { categories: CategoryNode[] }) {
  return (
    <section aria-label="Choose Your Category" className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <p className="text-xs font-bold tracking-widest text-[#D49514] uppercase">
          Collections
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#047857] sm:text-3xl">
          সকল ক্যাটাগরি
        </h2>
        <div className="mt-2">
          <GoldFlourish align="center" />
        </div>
      </div>

      <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 md:grid-cols-5 lg:grid-cols-9">
        <Link
          href="/new-arrivals"
          className="group flex w-28 shrink-0 flex-col items-center rounded-xl border border-[#F2DC9B] bg-[#FEF9E7] px-2.5 py-4 text-center transition hover:-translate-y-1 hover:border-[#E5A923] hover:shadow-md sm:w-auto"
        >
          <RubElHizbBadge variant="forest" size="md">
            <Sparkles className="h-5 w-5 text-[#FDE047]" />
          </RubElHizbBadge>
          <span className="mt-3 line-clamp-1 text-sm font-bold text-[#047857]">
            New Arrivals
          </span>
          <span className="text-xs text-[#B45309]">নতুন কালেকশন</span>
        </Link>

        {categories.map((cat) => {
          const IconComponent = CATEGORY_ICONS[cat.slug] || Tag;
          const label = getHybridCategoryLabel(cat);

          return (
            <Link
              key={cat._id}
              href={`/category/${cat.slug}`}
              className="group flex w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-2.5 py-4 text-center transition hover:-translate-y-1 hover:border-[#047857]/40 hover:bg-emerald-50/30 hover:shadow-md sm:w-auto"
            >
              <RubElHizbBadge variant="cream" size="md">
                <IconComponent className="h-5 w-5 text-[#047857] transition group-hover:text-[#D49514]" />
              </RubElHizbBadge>
              <span className="mt-3 line-clamp-2 text-sm font-bold text-neutral-900 group-hover:text-[#047857]">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
