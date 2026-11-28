import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { siteConfig } from '@/config/site';

/**
 * Franja roja superior en una sola línea: en móvil solo queda el mayoreo (la ciudad aparece
 * desde sm y el WhatsApp desde md), para no partir el texto en dos líneas.
 */
export function TopBar() {
  return (
    <div className="truncate bg-red px-4 py-1.5 text-center font-display text-2xs font-bold tracking-[0.14em] whitespace-nowrap text-on-accent uppercase on-red sm:py-2 sm:tracking-label">
      <span className="hidden sm:inline">
        {siteConfig.location.city}, {siteConfig.location.country}
        <span aria-hidden className="mx-3 text-gold-light">
          ◆
        </span>
      </span>
      <span>
        {WHOLESALE_PERCENT}% al mayor desde {WHOLESALE.minQty} piezas
      </span>
      <span className="hidden md:inline">
        <span aria-hidden className="mx-3 text-gold-light">
          ◆
        </span>
        WhatsApp {siteConfig.contact.whatsappDisplay}
      </span>
    </div>
  );
}
