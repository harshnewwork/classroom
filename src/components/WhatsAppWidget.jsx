import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';

export function WhatsAppWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const timer = setTimeout(() => setOpen(true), 3500);
    return () => clearTimeout(timer);
  }, [location.pathname]);
  const chatUrl = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent('Hi! I would like to book a free demo at Mentors Studio.')}`;
  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      {open && <div className="relative w-[280px] rounded-sm border-2 border-[#C9A96B] bg-[#1A1A1A] p-4 text-white shadow-2xl">
        <button type="button" onClick={() => setOpen(false)} aria-label="Close WhatsApp chat" className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-[#C9A96B]/60 bg-[#231F1B] text-[#D4B87A]"><X size={13} /></button>
        <p className="font-display text-base font-bold leading-snug">Hi! Want to book a free demo? Chat with us</p>
        <a href={chatUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-xs bg-[#25D366] px-3 py-2 font-mono text-[11px] font-bold text-white hover:bg-[#20c05a]"><MessageCircle size={15} /> Chat on WhatsApp</a>
      </div>}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label="Open WhatsApp chat" className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/30 transition-transform hover:scale-105"><MessageCircle size={28} /></button>
    </div>
  );
}
