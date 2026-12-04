import { ShopSettings } from '@/types/api.types';
import { Facebook, Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { AlMadinaLogo } from '../ui/AlMadinaLogo';

export function Footer({ settings }: { settings: ShopSettings | null }) {
  const shopName = settings?.shopName || 'Al-Madina Library & Shop';
  const address = settings?.address || 'Kushtia, Bangladesh';
  const phone = settings?.phone || '01700000000';
  const email = settings?.email || 'info@almadinalibrary.com';
  const fbUrl =
    settings?.facebookUrl ||
    'https://www.facebook.com/people/%E0%A6%86%E0%A6%B2-%E0%A6%AE%E0%A6%A6%E0%A6%BF%E0%A6%A8%E0%A6%BE-%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%AC%E0%A7%8D%E0%A6%B0%E0%A7%87%E0%A6%B0%E0%A6%BF-%E0%A6%8F%E0%A6%A8%E0%A7%8D%E0%A6%A1-%E0%A6%B6%E0%A6%AA-%E0%A6%95%E0%A7%81%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A7%9F%E0%A6%BE/61593065433735/';

  return (
    <footer className="no-print mt-10 border-t-2 border-[#E5A923] bg-[#064E3B] text-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-block">
              <AlMadinaLogo variant="light" compact />
            </Link>
            <p className="text-xs leading-relaxed text-emerald-100/85">
              ইলমের আলো, জীবনের পথ — ইসলামিক ও একাডেমিক বই, শিক্ষা উপকরণ, আতর, টুপি,
              জায়নামাজ, চকলেট এবং গিফট আইটেম।
            </p>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDE047] hover:underline"
            >
              <Facebook className="h-3.5 w-3.5" />
              <span>Facebook Page</span>
            </a>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#E5A923] uppercase">
              Categories
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm text-emerald-100/90">
              <li>
                <Link href="/new-arrivals" className="hover:text-[#FDE047]">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/category/books" className="hover:text-[#FDE047]">
                  বই
                </Link>
              </li>
              <li>
                <Link
                  href="/category/educational-accessories"
                  className="hover:text-[#FDE047]"
                >
                  শিক্ষা উপকরণ
                </Link>
              </li>
              <li>
                <Link href="/category/perfume" className="hover:text-[#FDE047]">
                  Perfume
                </Link>
              </li>
              <li>
                <Link href="/category/food-item" className="hover:text-[#FDE047]">
                  Food Item &amp; Kids
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#E5A923] uppercase">
              Quick Links
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm text-emerald-100/90">
              <li>
                <Link href="/shop" className="hover:text-[#FDE047]">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#FDE047]">
                  Orders &amp; Tracking
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#FDE047]">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FDE047]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FDE047]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#E5A923] uppercase">
              Kushtia Store
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-emerald-100/90">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A923]" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#E5A923]" />
                <a href={`tel:${phone}`} className="hover:text-[#FDE047]">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#E5A923]" />
                <a href={`mailto:${email}`} className="hover:text-[#FDE047]">
                  {email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Developer Info (left/center aligned away from floating WhatsApp) */}
        <div className="mt-6 flex flex-wrap items-center justify-start gap-x-4 gap-y-1.5 border-t border-white/15 pt-4 pr-16 text-xs text-emerald-100/80 sm:pr-32">
          <span>
            © {new Date().getFullYear()} {shopName}. All rights reserved.
          </span>
          <span>·</span>
          <a
            href="https://fatihforge.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#FDE047] hover:underline"
          >
            Developer Info
          </a>
        </div>
      </div>
    </footer>
  );
}
