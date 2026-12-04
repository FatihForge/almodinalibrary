import { storefrontApi } from '@/lib/endpoints';
import { ShopSettings } from '@/types/api.types';
import { BookOpen, CheckCircle2, HeartHandshake, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  let settings: ShopSettings | null = null;
  try {
    const res = await storefrontApi.getPublicSettings();
    settings = res.data;
  } catch {
    // fallback
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <section className="rounded-3xl border border-[#EED89B] bg-white p-6 sm:p-10">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-bold tracking-[0.18em] text-[#C88F18] uppercase">
          About Us
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-noto-serif-bn)] text-2xl font-bold text-[#0A4A35] sm:text-4xl">
          {settings?.shopNameBn || 'আল-মদিনা লাইব্রেরি এন্ড শপ'}
        </h1>
        <p className="mt-2 text-sm font-semibold text-[#C88F18]">
          ইলমের আলো, জীবনের পথ · বিশ্বস্ত পণ্য এক ছাদের নিচে
        </p>
        <p className="mt-5 text-sm leading-relaxed text-[#64615B] sm:text-base">
          কুষ্টিয়ার সুপরিচিত ও বিশ্বস্ত বই এবং ইসলামিক ও জেনারেল পণ্যের প্রতিষ্ঠান{' '}
          <strong className="text-[#18181B]">আল-মদিনা লাইব্রেরি এন্ড শপ</strong>। আমাদের লক্ষ্য হলো
          পাঠক ও ক্রেতাদের হাতে মানসম্মত বই, শিক্ষা উপকরণ, খাঁটি আতর, টুপি, জায়নামাজ,
          চকলেট ও গিফট আইটেম সুলভ মূল্যে এবং নিরাপদ ডেলিভারিতে পৌঁছে দেওয়া।
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            {
              Icon: BookOpen,
              title: 'বইয়ের সমৃদ্ধ সংগ্রহ',
              desc: 'তাত্ত্বিক, কওমি, একাডেমিক, ইতিহাস, উপন্যাস ও শিশুতোষ বই এক জায়গায়।',
            },
            {
              Icon: ShieldCheck,
              title: 'খাঁটি ও মানসম্মত পণ্য',
              desc: 'অ্যালকোহল-মুক্ত আতর, আরামদায়ক জায়নামাজ, টুপি ও প্রিমিয়াম গিফট আইটেম।',
            },
            {
              Icon: Truck,
              title: 'কুষ্টিয়া ও সারাদেশে ডেলিভারি',
              desc: 'দোকান থেকে পিকআপ ফ্রি, কুষ্টিয়া জেলায় ৫০৳ এবং সারাদেশে ১২০৳।',
            },
            {
              Icon: HeartHandshake,
              title: 'সহজ পেমেন্ট ও ট্র্যাকিং',
              desc: 'লগইন ছাড়াই Guest Checkout, COD ও bKash / Nagad / Rocket সাপোর্ট।',
            },
          ].map((card) => {
            const Icon = card.Icon;
            return (
              <div
                key={card.title}
                className="flex items-start gap-3 rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#18181B]">{card.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#64615B]">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#047857]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>সব পণ্য দেখুন</span>
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[#E6E1D6] bg-white px-6 py-2.5 text-xs font-bold text-[#18181B] transition hover:border-[#059669]"
          >
            <span>যোগাযোগ করুন</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
