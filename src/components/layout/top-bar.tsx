import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { siteConfig } from '@/config/site';

export function TopBar() {
  return (
    <div className="bg-red px-4 py-2 text-center font-display text-2xs font-bold tracking-label text-balance text-on-accent uppercase on-red">
      <span>
        {siteConfig.location.city}, {siteConfig.location.country}
      </span>
      <span aria-hidden className="mx-3 text-gold-light">
        ◆
      </span>
      <span>
        {WHOLESALE_PERCENT}% al mayor desde {WHOLESALE.minQty} piezas
      </span>
      <span aria-hidden className="mx-3 hidden text-gold-light sm:inline">
        ◆
      </span>
      <span className="hidden sm:inline">WhatsApp {siteConfig.contact.whatsappDisplay}</span>
    </div>
  );
}
