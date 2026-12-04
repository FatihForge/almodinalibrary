'use client';

import { resolveImageUrl } from '@/lib/format';
import { Banner } from '@/types/api.types';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { GoldFlourish } from '../ui/IslamicOrnaments';

interface HeroSlide {
  id: string;
  image: string;
  eyebrow: string;
  headline: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    image: '/images/hero-showcase.jpg',
    eyebrow: 'আল-মদিনা লাইব্রেরি এন্ড শপ · কুষ্টিয়া',
    headline: 'ইলমের আলো,',
    highlight: 'জীবনের পথ',
    subtitle:
      'ইসলামিক ও একাডেমিক বই, শিক্ষা উপকরণ, খাঁটি আতর, টুপি, জায়নামাজ ও গিফট আইটেম — বিশ্বস্ত পণ্য এক ছাদের নিচে।',
    ctaLabel: 'New Arrivals দেখুন',
    ctaHref: '/new-arrivals',
  },
  {
    id: 'slide-2',
    image: '/images/hero-books-chocolates.jpg',
    eyebrow: 'বই ও গিফট কালেকশন',
    headline: 'জ্ঞান ও উপহারের',
    highlight: 'রুচিশীল ঠিকানা',
    subtitle:
      'তাত্ত্বিক, ইতিহাস, উপন্যাস ও শিশুতোষ বইয়ের পাশাপাশি প্রিমিয়াম চকলেট এবং ক্যালিগ্রাফি ওয়ালমেট।',
    ctaLabel: 'বইয়ের সংগ্রহ দেখুন',
    ctaHref: '/category/books',
  },
  {
    id: 'slide-3',
    image: '/images/hero-prayer-oud.jpg',
    eyebrow: 'আতর, টুপি ও জায়নামাজ',
    headline: 'সুন্নাহ ও আভিজাত্যের',
    highlight: 'বিশুদ্ধ স্পর্শ',
    subtitle:
      'অ্যালকোহল-মুক্ত খাঁটি আতর (3ml / 6ml / 12ml), আরামদায়ক ভেলভেট জায়নামাজ ও কারুকাজ করা টুপি।',
    ctaLabel: 'Perfume Collection',
    ctaHref: '/category/perfume',
  },
];

export function HeroMotionSection({ banners = [] }: { banners?: Banner[] }) {
  const slides = useMemo<HeroSlide[]>(() => {
    const heroBanners = banners.filter((b) => b.position === 'hero' && b.isActive);
    if (heroBanners.length > 0) {
      return heroBanners.map((b, idx) => ({
        id: b._id || `banner-${idx}`,
        image: resolveImageUrl(b.image),
        eyebrow: 'আল-মদিনা লাইব্রেরি এন্ড শপ · কুষ্টিয়া',
        headline: b.titleBn || b.title,
        highlight: '',
        subtitle:
          b.subtitle ||
          'আল-মদিনা লাইব্রেরি এন্ড শপ, কুষ্টিয়া — বিশ্বস্ত পণ্য এক ছাদের নিচে।',
        ctaLabel: 'Explore Now',
        ctaHref: b.linkUrl || '/shop',
      }));
    }
    return DEFAULT_SLIDES;
  }, [banners]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[activeIndex % slides.length];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative min-h-[420px] w-full overflow-hidden bg-[#065F46] text-white sm:min-h-[480px] lg:min-h-[540px]">
      {/* Bright Full-Bleed Animated Background Photography */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0.35, scale: 1.07 }}
          animate={{ opacity: 1, scale: [1.0, 1.06] }}
          exit={{ opacity: 0.35 }}
          transition={{
            opacity: { duration: 0.85, ease: 'easeInOut' },
            scale: { duration: 6.5, ease: 'linear' },
          }}
          className="absolute inset-0"
        >
          <Image
            src={current.image}
            alt={current.headline}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center brightness-105"
          />
        </motion.div>
      </AnimatePresence>

      {/* Crisp Vivid Emerald Gradient Overlay — keeps right photography bright */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-[#064E3B]/92 via-[#047857]/70 to-transparent"
      />
      <div
        aria-hidden
        className="bg-islamic-pattern pointer-events-none absolute inset-0 opacity-60"
      />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[420px] max-w-7xl flex-col justify-center px-4 pt-10 pb-20 sm:min-h-[480px] sm:px-6 sm:pb-24 lg:min-h-[540px] lg:pb-28">
        <div className="max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <p className="text-sm font-semibold tracking-wide text-[#FDE047] sm:text-base">
                  {current.eyebrow}
                </p>
                <GoldFlourish align="left" />
              </div>

              <h1 className="text-3xl leading-[1.22] font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
                {current.headline}{' '}
                {current.highlight && (
                  <span className="text-[#FDE047]">{current.highlight}</span>
                )}
              </h1>

              <p className="max-w-lg text-[15px] leading-relaxed text-white/95 sm:text-base">
                {current.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#E5A923] px-6 py-3 text-sm font-bold text-neutral-950 shadow-lg shadow-black/20 transition hover:bg-[#F59E0B] active:scale-[0.98]"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-black/20 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-[#FDE047] hover:text-[#FDE047]"
            >
              <span>সব পণ্য দেখুন</span>
            </Link>
          </div>
        </div>

        {/* Slide Controls */}
        {slides.length > 1 && (
          <div className="mt-6 flex items-center gap-3 sm:absolute sm:right-6 sm:bottom-20 sm:mt-0">
            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? 'w-7 bg-[#E5A923]' : 'w-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous hero slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white backdrop-blur-xs transition hover:bg-[#E5A923] hover:text-neutral-950"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next hero slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white backdrop-blur-xs transition hover:bg-[#E5A923] hover:text-neutral-950"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Curved Mosque-Dome Transition */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 84"
          preserveAspectRatio="none"
          className="h-9 w-full fill-white sm:h-14 lg:h-16"
        >
          <path d="M0,84 L0,50 Q360,84 630,36 Q720,0 810,36 Q1080,84 1440,50 L1440,84 Z" />
        </svg>
      </div>
    </section>
  );
}
