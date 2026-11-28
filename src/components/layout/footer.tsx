import Link from 'next/link';
import { PAYMENT_METHODS, SHIPPING_CARRIERS } from '@/config/business';
import { infoNav, shopNav } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { Icon } from '@/components/ui/icon';
import { whatsAppChatUrl } from '@/lib/whatsapp';
import { BrandEmblem } from './brand-emblem';

/** Enlaces de 44px de alto (objetivo táctil) sin separación extra entre ellos. */
const linkClass =
  'inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors hover:text-gold';
const titleClass = 'font-display text-xs font-bold uppercase tracking-label text-fg';
const chipClass = 'rounded-full border border-line px-2 py-0.5 text-2xs text-fg-muted';

function ChipList({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-fg-subtle">{label}</p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item} className={chipClass}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  const { contact, location } = siteConfig;

  return (
    <footer className="bg-surface">
      {/* Filete dorado superior */}
      <div aria-hidden className="rule-gold" />

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <div className="flex items-center gap-3">
            <BrandEmblem className="h-12 w-10 text-gold" />
            <span className="text-gold-gradient font-script text-4xl">{siteConfig.name}</span>
          </div>
          <p className="font-script text-2xl">
            <span className="text-gold-gradient">{siteConfig.slogan}</span>
          </p>
          <p className="text-sm text-fg-muted">{siteConfig.description}</p>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className={titleClass}>Tienda</h2>
          <ul className="flex flex-col">
            {shopNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className={titleClass}>Navegación</h2>
          <ul className="flex flex-col">
            {infoNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 flex flex-col gap-3 lg:col-span-1">
          <h2 className={titleClass}>Contacto</h2>
          <ul className="flex flex-col text-sm text-fg-muted">
            <li className="flex min-h-11 items-center gap-2">
              <Icon name="mapPin" size={18} className="shrink-0 text-gold" />
              {location.city}, {location.state}, {location.country}
            </li>
            <li>
              <a
                href={whatsAppChatUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClass} gap-2`}
              >
                <Icon name="whatsapp" size={18} className="shrink-0 text-gold" />
                {contact.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className={`${linkClass} gap-2 break-all`}>
                <Icon name="mail" size={18} className="shrink-0 text-gold" />
                {contact.email}
              </a>
            </li>
          </ul>
          <div className="mt-2 flex flex-col gap-4">
            <ChipList label="Envíos" items={SHIPPING_CARRIERS} />
            <ChipList label="Pagos" items={PAYMENT_METHODS} />
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-fg-subtle sm:px-6 sm:text-left">
          © {year} {siteConfig.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
