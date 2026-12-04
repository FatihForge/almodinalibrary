import { storefrontApi } from '@/lib/endpoints';
import { normalizeWhatsappPhone } from '@/lib/whatsappHelper';
import { ShopSettings } from '@/types/api.types';
import { Facebook, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  let settings: ShopSettings | null = null;
  try {
    const res = await storefrontApi.getPublicSettings();
    settings = res.data;
  } catch {
    // fallback
  }

  const phone = settings?.phone || '01700000000';
  const waDigits = normalizeWhatsappPhone(phone);
  const fbUrl =
    settings?.facebookUrl ||
    'https://www.facebook.com/people/%E0%A6%86%E0%A6%B2-%E0%A6%AE%E0%A6%A6%E0%A6%BF%E0%A6%A8%E0%A6%BE-%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%AC%E0%A7%8D%E0%A6%B0%E0%A7%87%E0%A6%B0%E0%A6%BF-%E0%A6%8F%E0%A6%A8%E0%A7%8D%E0%A6%A1-%E0%A6%B6%E0%A6%AA-%E0%A6%95%E0%A7%81%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A7%9F%E0%A6%BE/61593065433735/';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-[#EED89B] bg-white p-6 sm:p-10">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-bold tracking-[0.18em] text-[#C88F18] uppercase">
          Contact Us
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-noto-serif-bn)] text-2xl font-bold text-[#0A4A35] sm:text-3xl">
          যোগাযোগ ও দোকানের ঠিকানা
        </h1>
        <p className="mt-2 text-sm text-[#64615B]">
          যেকোনো বইয়ের খোঁজ, অর্ডার সহায়তা বা পাইকারি তথ্যের জন্য সরাসরি কল বা মেসেজ করুন।
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#064E3B]">
              <MapPin className="h-4.5 w-4.5 text-[#059669]" />
              <span>দোকানের ঠিকানা</span>
            </div>
            <p className="mt-2 text-sm text-[#18181B]">
              {settings?.shopNameBn || 'আল-মদিনা লাইব্রেরি এন্ড শপ'}
            </p>
            <p className="mt-1 text-sm text-[#64615B]">
              {settings?.address || 'Kushtia, Bangladesh'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#064E3B]">
              <Phone className="h-4.5 w-4.5 text-[#059669]" />
              <span>ফোন ও ইমেইল</span>
            </div>
            <a
              href={`tel:${phone}`}
              className="mt-2 block text-sm font-semibold text-[#18181B] hover:text-[#059669]"
            >
              {phone}
            </a>
            <a
              href={`mailto:${settings?.email || 'info@almadinalibrary.com'}`}
              className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#64615B] hover:text-[#059669]"
            >
              <Mail className="h-3.5 w-3.5" />
              {settings?.email || 'info@almadinalibrary.com'}
            </a>
          </div>

          <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#064E3B]">
              <Truck className="h-4.5 w-4.5 text-[#059669]" />
              <span>ডেলিভারি তথ্য</span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#64615B]">
              <li>দোকান থেকে পিকআপ: ফ্রি</li>
              <li>কুষ্টিয়া শহর ও জেলা: ৳{settings?.deliveryCharges?.kushtia ?? 50}</li>
              <li>সারাদেশ কুরিয়ার: ৳{settings?.deliveryCharges?.outsideKushtia ?? 120}</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#064E3B]">
              <MessageCircle className="h-4.5 w-4.5 text-[#059669]" />
              <span>সরাসরি চ্যাট ও সোশ্যাল</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-xs font-bold text-white hover:bg-[#047857]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E1D6] bg-white px-4 py-2 text-xs font-bold text-[#18181B] hover:border-[#059669]"
              >
                <Facebook className="h-3.5 w-3.5 text-[#059669]" />
                Facebook Page
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
