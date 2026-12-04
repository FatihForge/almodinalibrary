import { CheckCircle2, CreditCard, MapPin, Truck } from 'lucide-react';
import { RubElHizbBadge } from '../ui/IslamicOrnaments';

const HIGHLIGHTS = [
  {
    Icon: MapPin,
    title: 'দোকান থেকে পিকআপ ফ্রি',
    subtitle: 'কুষ্টিয়া স্টোর থেকে সরাসরি সংগ্রহ করুন',
  },
  {
    Icon: Truck,
    title: 'কুষ্টিয়া ৫০৳ · সারাদেশ ১২০৳',
    subtitle: 'দ্রুত ও নিরাপদ হোম ডেলিভারি',
  },
  {
    Icon: CreditCard,
    title: 'COD + bKash / Nagad / Rocket',
    subtitle: 'হাতে পেয়ে অথবা মোবাইল ব্যাংকিং পেমেন্ট',
  },
  {
    Icon: CheckCircle2,
    title: 'লগইন ছাড়াই সহজ অর্ডার',
    subtitle: 'Guest Checkout ও লাইভ অর্ডার ট্র্যাকিং',
  },
];

export function TrustStrip() {
  return (
    <section className="bg-islamic-pattern-gold rounded-2xl border border-[#F2DC9B] bg-[#FEF9E7] px-4 py-7 sm:px-8">
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.Icon;
          return (
            <div
              key={item.title}
              className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:gap-3.5 sm:text-left"
            >
              <RubElHizbBadge variant="forest" size="sm">
                <Icon className="h-4 w-4 text-[#FDE047]" />
              </RubElHizbBadge>
              <div className="mt-2.5 sm:mt-0">
                <p className="text-sm font-bold text-[#047857]">{item.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-neutral-600">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
