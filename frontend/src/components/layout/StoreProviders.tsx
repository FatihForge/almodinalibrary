'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useToastStore } from '@/store/useToastStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect } from 'react';
import { QuickVariantModal } from '../product/QuickVariantModal';
import { CartDrawer } from './CartDrawer';
import { FloatingWhatsApp } from './FloatingWhatsApp';

export function StoreProviders({
  children,
  whatsappPhone,
}: {
  children: React.ReactNode;
  whatsappPhone?: string;
}) {
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const user = useAuthStore((s) => s.user);
  const fetchServerCart = useCartStore((s) => s.fetchServerCart);
  const setWishlistIds = useWishlistStore((s) => s.setIds);
  const toastMessage = useToastStore((s) => s.message);
  const toastType = useToastStore((s) => s.type);

  useEffect(() => {
    void hydrateAuth().then(() => fetchServerCart());
  }, [hydrateAuth, fetchServerCart]);

  useEffect(() => {
    if (user?.wishlist) {
      const ids = user.wishlist.map((w) => (typeof w === 'string' ? w : w._id));
      setWishlistIds(ids);
    }
  }, [user, setWishlistIds]);

  return (
    <>
      {children}
      <CartDrawer />
      <QuickVariantModal />
      <FloatingWhatsApp phone={whatsappPhone} />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-lg ${
              toastType === 'error'
                ? 'border-rose-200 bg-rose-600 text-white'
                : 'border-[#DDA326]/60 bg-[#0A4A35] text-white'
            }`}
          >
            {toastType === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-200" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#DDA326]" />
            )}
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
