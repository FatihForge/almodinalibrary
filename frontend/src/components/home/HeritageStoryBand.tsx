import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { GoldFlourish, RubElHizbBadge } from '../ui/IslamicOrnaments';

export function HeritageStoryBand() {
  return (
    <section className="overflow-hidden border-y border-[#F2DC9B] bg-[#FEF9E7]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12">
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div className="relative aspect-[4/3] w-[88%] overflow-hidden rounded-t-[110px] rounded-b-2xl border-2 border-[#E5A923] shadow-lg">
              <Image
                src="/images/hero-books-chocolates.jpg"
                alt="Curated Books & Gifts at Al-Madina Library"
                fill
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="relative -mt-20 ml-auto aspect-[4/3] w-[55%] overflow-hidden rounded-xl border-4 border-white shadow-xl sm:-mt-24">
              <Image
                src="/images/hero-prayer-oud.jpg"
                alt="Pure Attar, Tupi and Prayer Mat"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-widest text-[#D49514] uppercase">
              Al-Madina Heritage · Kushtia
            </p>
            <GoldFlourish align="left" />
          </div>

          <h2 className="text-2xl leading-snug font-bold text-[#047857] sm:text-3xl">
            জ্ঞান, সুন্নাহ ও আভিজাত্যের <span className="text-[#D49514]">বিশ্বস্ত সংগ্রহ</span>
          </h2>

          <p className="text-[15px] leading-relaxed text-neutral-700 sm:text-base">
            কুষ্টিয়ার আল-মদিনা লাইব্রেরি এন্ড শপ-এ পাবেন তাত্ত্বিক ও কওমি কিতাব থেকে শুরু করে
            একাডেমিক ও শিশুতোষ বই, শিক্ষা উপকরণ, খাঁটি আতর, টুপি, জায়নামাজ এবং প্রিয়জনকে
            উপহার দেওয়ার মতো রুচিশীল শোপিস ও চকলেট।
          </p>

          <div className="grid gap-4 pt-1 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <RubElHizbBadge variant="gold" size="sm">
                <BookOpen className="h-4 w-4 text-neutral-950" />
              </RubElHizbBadge>
              <div>
                <h3 className="text-[15px] font-bold text-[#047857]">প্রামাণ্য ও আসল বই</h3>
                <p className="text-xs text-neutral-600">
                  দেশের সেরা প্রকাশনীর আসল কপি ও আপডেটেড সংস্করণ।
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <RubElHizbBadge variant="forest" size="sm">
                <ShieldCheck className="h-4 w-4 text-[#FDE047]" />
              </RubElHizbBadge>
              <div>
                <h3 className="text-[15px] font-bold text-[#047857]">নির্ভরযোগ্য হোম ডেলিভারি</h3>
                <p className="text-xs text-neutral-600">
                  কুষ্টিয়ায় ৫০৳ এবং সারাদেশে ১২০৳ কুরিয়ারে দ্রুত ডেলিভারি।
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full bg-[#047857] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#E5A923] hover:text-neutral-950"
            >
              <span>আমাদের সম্পর্কে আরও জানুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
