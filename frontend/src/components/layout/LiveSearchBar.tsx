'use client';

import { catalogApi } from '@/lib/endpoints';
import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { ProductSummary } from '@/types/api.types';
import { Loader2, Search, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';

interface LiveSearchBarProps {
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}

export function LiveSearchBar({
  className = '',
  autoFocus = false,
  onNavigate,
}: LiveSearchBarProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(t);
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        const res = await catalogApi.getProducts({ search: trimmed, limit: 5 });
        setResults(res.data || []);
        setIsOpen(true);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsOpen(false);
    onNavigate?.();
    router.push(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="বই, লেখক, আতর বা গিফট খুঁজুন..."
          className="h-10.5 w-full rounded-full border border-neutral-200 bg-neutral-50 pr-10 pl-10 text-sm text-neutral-900 placeholder:text-neutral-500 transition focus:border-[#047857] focus:bg-white focus:ring-2 focus:ring-[#047857]/15 focus:outline-none"
        />
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#047857]" />}
          {query && !isLoading && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                setIsOpen(false);
              }}
              aria-label="Clear search"
              className="rounded-full p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </form>

      {isOpen && (
        <div className="absolute top-12 right-0 left-0 z-50 overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl">
          {results.length === 0 ? (
            <div className="px-4 py-5 text-center text-sm text-neutral-600">
              &ldquo;{query.trim()}&rdquo; দিয়ে কোনো পণ্য পাওয়া যায়নি
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {results.map((item) => {
                const effectivePrice = getEffectivePrice(item.price, item.discountPrice);
                return (
                  <Link
                    key={item._id}
                    href={`/product/${item.slug}`}
                    onClick={() => {
                      setIsOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-emerald-50/50"
                  >
                    <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                      <Image
                        src={resolveImageUrl(item.images?.[0])}
                        alt={item.titleBn || item.title}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {item.titleBn || item.title}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {item.bookDetails?.authorName ||
                          item.category?.nameBn ||
                          item.category?.name}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#047857]">
                      {formatPrice(effectivePrice)}
                    </p>
                  </Link>
                );
              })}
              <Link
                href={`/shop?search=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setIsOpen(false);
                  onNavigate?.();
                }}
                className="block bg-emerald-50 px-4 py-2.5 text-center text-xs font-bold text-[#047857] hover:bg-emerald-100"
              >
                সব ফলাফল দেখুন ({query.trim()}) →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
