'use client';

import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from '@/lib/constants';
import { normalizeWhatsappPhone } from '@/lib/whatsappHelper';

export function FloatingWhatsApp({ phone }: { phone?: string }) {
  const digits = normalizeWhatsappPhone(phone || WHATSAPP_NUMBER);
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম, আল-মদিনা লাইব্রেরি এন্ড শপ থেকে জানতে চাচ্ছি।'
  )}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Chat"
      title="WhatsApp-এ যোগাযোগ করুন"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className="no-print fixed right-4 bottom-5 z-30 flex items-center gap-2 rounded-full border-2 border-[#DDA326] bg-[#0A4A35] px-3.5 py-3 text-white shadow-xl shadow-[#063324]/30 transition hover:bg-[#063324] sm:right-6 sm:bottom-6 sm:px-4"
    >
      <MessageCircle className="h-5 w-5 text-[#F5D37E]" />
      <span className="hidden text-xs font-bold tracking-wide text-[#F5D37E] sm:inline">
        WhatsApp
      </span>
    </motion.a>
  );
}
