import { BrandEmblem } from '@/components/layout/brand-emblem';
import { ButtonLink } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { siteConfig } from '@/config/site';
import { buildWhatsAppUrl, whatsAppChatUrl } from '@/lib/whatsapp';

const iconClass =
  'grid size-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold';
const labelClass = 'font-display text-xs font-bold tracking-label text-fg-subtle uppercase';

/**
 * Contacto: la tarjeta de WhatsApp (el canal de venta) va primero en móvil y fija a la derecha en
 * escritorio. Teléfono y correo son enlaces de tarjeta completa.
 */
export function ContactDetails() {
  const { contact, location } = siteConfig;
  const links: { icon: IconName; title: string; value: string; href: string }[] = [
    {
      icon: 'whatsapp',
      title: 'Teléfono / WhatsApp',
      value: contact.whatsappDisplay,
      href: whatsAppChatUrl(),
    },
    { icon: 'mail', title: 'Correo', value: contact.email, href: `mailto:${contact.email}` },
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_420px]">
      <ul className="flex flex-col gap-4">
        <li className="flex items-center gap-4 card p-5">
          <span className={iconClass}>
            <Icon name="mapPin" />
          </span>
          <div className="min-w-0">
            <p className={labelClass}>Ubicación</p>
            <p className="text-fg">
              {location.city}, estado {location.state}, {location.country}
            </p>
          </div>
        </li>
        {links.map((item) => {
          const external = item.href.startsWith('http');
          return (
            <li key={item.title}>
              <a
                href={item.href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-4 card p-5 transition-colors hover:border-gold/50"
              >
                <span className={iconClass}>
                  <Icon name={item.icon} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className={labelClass}>{item.title}</span>
                  <span className="break-all text-fg transition-colors group-hover:text-gold">
                    {item.value}
                  </span>
                </span>
                <Icon
                  name="chevronRight"
                  size={18}
                  className="ml-auto shrink-0 text-fg-subtle transition-colors group-hover:text-gold"
                />
              </a>
            </li>
          );
        })}
      </ul>

      <div className="relative order-first flex h-fit flex-col gap-4 overflow-hidden rounded-card border border-gold/40 bg-surface p-8 lg:sticky lg:top-24 lg:order-none">
        <BrandEmblem
          weight="official"
          className="pointer-events-none absolute -right-6 -bottom-6 h-40 w-32 text-gold opacity-10"
        />
        <h2 className="relative font-display text-xl font-bold">Atención inmediata por WhatsApp</h2>
        <p className="relative text-sm text-fg-muted">
          ¿Dudas sobre tallas, disponibilidad o pedidos al mayor? Escríbenos directamente.
        </p>
        <ButtonLink
          href={buildWhatsAppUrl(`Hola ${siteConfig.name}, quisiera realizar una consulta.`)}
          external
          variant="whatsapp"
          size="lg"
          fullWidth
          className="relative"
        >
          <Icon name="whatsapp" size={18} /> Escribir al WhatsApp
        </ButtonLink>
      </div>
    </div>
  );
}
