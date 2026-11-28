import { Icon, type IconName } from '@/components/ui/icon';
import { PAYMENT_METHODS } from '@/config/business';
import { siteConfig } from '@/config/site';
import { shippingCarriersText } from '@/data/shipping';
import { formatList } from '@/lib/format-list';

const items: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'truck',
    title: `Envíos a toda ${siteConfig.location.country}`,
    text: shippingCarriersText,
  },
  { icon: 'card', title: 'Pagos', text: formatList(PAYMENT_METHODS) },
  { icon: 'whatsapp', title: 'Asesoría por WhatsApp', text: siteConfig.contact.whatsappDisplay },
];

/**
 * Franja de confianza bajo el hero: cómo llega el pedido, cómo se paga y dónde preguntar.
 * Todo sale de business.ts y site.ts. Los títulos son párrafos (no headings) para no alterar el
 * esquema de encabezados de la página.
 */
export function TrustStrip() {
  return (
    <section aria-label="Envíos, pagos y atención">
      <ul className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 md:grid-cols-3 md:divide-x md:divide-line">
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-4 md:px-6 md:first:pl-0">
            <Icon name={item.icon} size={20} className="shrink-0 text-gold" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-display text-2xs font-bold tracking-label text-fg uppercase">
                {item.title}
              </p>
              <p className="text-xs text-fg-muted">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div aria-hidden className="rule-gold" />
    </section>
  );
}
