import { ProductSummary } from '@/types/api.types';
import Link from 'next/link';
import { ProductCard } from '../product/ProductCard';

interface ProductSectionProps {
  kicker: string;
  title: string;
  viewAllHref: string;
  products: ProductSummary[];
  emptyText?: string;
}

export function ProductSection({
  kicker,
  title,
  viewAllHref,
  products,
  emptyText = 'এই সেকশনে খুব শীঘ্রই নতুন পণ্য যোগ করা হবে।',
}: ProductSectionProps) {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between border-b border-neutral-200 pb-3">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#D49514] uppercase">
            {kicker}
          </p>
          <h2 className="mt-0.5 text-xl font-bold text-neutral-900 sm:text-2xl">
            {title}
          </h2>
        </div>

        <Link
          href={viewAllHref}
          className="shrink-0 rounded-full border border-[#047857]/25 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-[#047857] transition hover:bg-[#047857] hover:text-white sm:text-sm"
        >
          See All →
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/70 px-6 py-10 text-center text-sm text-neutral-600">
          {emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
