import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Bengali, Noto_Serif_Bengali, Roboto } from 'next/font/google';
import './globals.css';

const roboto = Roboto({
  subsets: ['latin'],
  variable: '--font-roboto',
  weight: ['400', '500', '700'],
  display: 'swap',
});

const notoSerifBn = Noto_Serif_Bengali({
  subsets: ['bengali'],
  variable: '--font-noto-serif-bn',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const notoSansBn = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-noto-bn',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'আল-মদিনা লাইব্রেরি এন্ড শপ | Al-Madina Library & Shop, Kushtia',
    template: '%s | Al-Madina Library & Shop',
  },
  description:
    'ইলমের আলো, জীবনের পথ — ইসলামিক ও একাডেমিক বই, শিক্ষা উপকরণ, আতর, টুপি, জায়নামাজ, চকলেট এবং গিফট আইটেম এক ছাদের নিচে। কুষ্টিয়া ও সারাদেশে হোম ডেলিভারি।',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#047857',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${roboto.variable} ${notoSerifBn.variable} ${notoSansBn.variable}`}
    >
      <body className="min-h-screen bg-white text-[#111827] antialiased">
        {children}
      </body>
    </html>
  );
}
