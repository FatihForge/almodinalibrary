'use client';

import { getHybridCategoryLabel } from '@/lib/format';
import { CategoryNode } from '@/types/api.types';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function MegaMenu({ categories }: { categories: CategoryNode[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <nav
      aria-label="Primary Categories"
      className="hidden border-t border-neutral-100 bg-white lg:block"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-6">
        <Link
          href="/new-arrivals"
          className="border-b-2 border-transparent px-3 py-2.5 text-sm font-semibold text-[#047857] transition hover:border-[#E5A923]"
        >
          New Arrivals
        </Link>

        <Link
          href="/shop"
          className="border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-[#047857] hover:text-[#047857]"
        >
          All Products
        </Link>

        {categories.map((cat) => {
          const hasChildren = cat.children && cat.children.length > 0;
          const isOpen = hoveredId === cat._id;

          return (
            <div
              key={cat._id}
              className="relative"
              onMouseEnter={() => setHoveredId(cat._id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <Link
                href={`/category/${cat.slug}`}
                className="inline-flex items-center gap-1 border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-[#047857] hover:text-[#047857]"
              >
                <span>{getHybridCategoryLabel(cat)}</span>
                {hasChildren && (
                  <ChevronDown
                    className={`h-4 w-4 text-neutral-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#047857]' : ''
                    }`}
                  />
                )}
              </Link>

              {hasChildren && isOpen && (
                <div className="absolute top-full left-0 z-50 w-64 rounded-b-xl border border-t-2 border-neutral-200 border-t-[#047857] bg-white p-2.5 shadow-xl">
                  <div className="mb-1.5 flex items-center justify-between border-b border-neutral-100 px-2.5 pb-2">
                    <span className="text-xs font-bold text-[#047857]">
                      {getHybridCategoryLabel(cat)}
                    </span>
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setHoveredId(null)}
                      className="text-xs font-semibold text-[#D49514] hover:underline"
                    >
                      See All →
                    </Link>
                  </div>
                  <ul className="space-y-0.5">
                    {cat.children.map((child) => (
                      <li key={child._id}>
                        <Link
                          href={`/category/${child.slug}`}
                          onClick={() => setHoveredId(null)}
                          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium text-neutral-800 transition hover:bg-emerald-50 hover:text-[#047857]"
                        >
                          <span>{getHybridCategoryLabel(child)}</span>
                        </Link>
                        {child.children && child.children.length > 0 && (
                          <div className="ml-3 flex flex-wrap gap-1 px-2 pb-1.5">
                            {child.children.map((sub) => (
                              <Link
                                key={sub._id}
                                href={`/category/${sub.slug}`}
                                onClick={() => setHoveredId(null)}
                                className="rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 hover:bg-emerald-50 hover:text-[#047857]"
                              >
                                {getHybridCategoryLabel(sub)}
                              </Link>
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
