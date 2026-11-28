'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { mainNav, isActivePath } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { ButtonLink } from '@/components/ui/button';
import { Drawer } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { Logo } from './logo';

/**
 * Header fijo con navegación y menú móvil.
 * `actions` recibe los botones de la derecha (búsqueda, carrito) para no acoplar
 * el header al estado del carrito.
 */
export function Header({ actions }: { actions?: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-18 sm:gap-6 sm:px-6">
        <Logo />

        <nav aria-label="Principal" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative px-3 py-2 font-display text-2xs font-bold tracking-label uppercase transition-colors',
                      active ? 'text-gold' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span aria-hidden className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 xl:ml-2">
          {actions}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid size-11 place-items-center rounded-full text-fg hover:bg-surface-raised xl:hidden"
            aria-expanded={menuOpen}
          >
            <Icon name="menu" label="Abrir menú" />
          </button>
        </div>
      </div>

      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Menú"
        footer={
          <div className="flex flex-col gap-4">
            <p className="font-script text-3xl">
              <span className="text-gold-gradient">{siteConfig.slogan}</span>
            </p>
            <ButtonLink
              href={buildWhatsAppUrl(`Hola ${siteConfig.name}, quisiera realizar una consulta.`)}
              external
              variant="whatsapp"
              size="lg"
              fullWidth
            >
              <Icon name="whatsapp" size={18} /> Escribir por WhatsApp
            </ButtonLink>
            <p className="text-xs text-fg-subtle">
              {WHOLESALE_PERCENT}% de descuento al mayor desde {WHOLESALE.minQty} piezas.
            </p>
          </div>
        }
      >
        <nav aria-label="Móvil" className="flex h-full flex-col">
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-12 items-center justify-between py-2 font-display text-base font-bold tracking-label uppercase transition-colors',
                      active ? 'text-gold' : 'text-fg hover:text-gold',
                    )}
                  >
                    {item.label}
                    <Icon
                      name="chevronRight"
                      size={16}
                      className={active ? 'text-gold' : 'text-fg-subtle'}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </Drawer>
    </header>
  );
}
