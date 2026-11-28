'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { Drawer } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { WhatsAppCheckoutButton } from '@/features/checkout/whatsapp-checkout-button';
import { cartPath, checkoutPath } from '@/lib/routes';
import { useCart, type CartAnnouncement } from './cart-context';
import { CartLineItem } from './cart-line-item';
import { CartTotalsList, WholesaleProgress } from './cart-summary';
import { EmptyCart } from './empty-cart';
import { describeQuantity } from './pricing';
import { useCartFocus } from './use-cart-focus';

/**
 * Región viva dentro de la cesta: lo que queda fuera de un <dialog> modal es inerte y no se
 * anuncia. El texto se escribe un instante después de abrir, para que el lector ya tenga la
 * región en el árbol de accesibilidad y la lea como un cambio.
 */
function CartAnnouncer({
  open,
  announcement,
}: {
  open: boolean;
  announcement: CartAnnouncement | null;
}) {
  const [spokenId, setSpokenId] = useState<number | null>(null);
  useEffect(() => {
    if (!open || !announcement) return;
    const timer = setTimeout(() => setSpokenId(announcement.id), 250);
    return () => clearTimeout(timer);
  }, [open, announcement]);
  return (
    <p role="status" className="sr-only">
      {open && announcement && announcement.id === spokenId ? announcement.text : ''}
    </p>
  );
}

export function CartDrawer() {
  const { lines, totals, isDrawerOpen, announcement, closeDrawer } = useCart();
  const { containerRef, status, lineRemoved, sizeChanged } = useCartFocus(lines);
  const empty = lines.length === 0;

  return (
    <Drawer
      open={isDrawerOpen}
      onClose={closeDrawer}
      title="Cesta de compras"
      footer={
        empty ? null : (
          // Pie fijo: el total y la acción principal siempre a la vista, aunque haya muchas líneas.
          <div className="flex flex-col gap-3">
            <CartTotalsList totals={totals} compact />
            <ButtonLink href={checkoutPath} size="lg" fullWidth onClick={closeDrawer}>
              Finalizar compra
            </ButtonLink>
            {/*
              Dos acciones secundarias: en una fila cuando caben sin partirse; si no (móvil), una
              debajo de la otra, cada una en su línea.
            */}
            <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
              <Link
                href={cartPath}
                onClick={closeDrawer}
                className="inline-flex min-h-11 items-center font-medium whitespace-nowrap text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
              >
                Ver cesta completa
              </Link>
              <WhatsAppCheckoutButton className="-ml-2 sm:-mr-2 sm:ml-0" />
            </div>
          </div>
        )
      }
    >
      <CartAnnouncer open={isDrawerOpen} announcement={announcement} />
      <p role="status" className="sr-only">
        {status}
      </p>
      <div ref={containerRef}>
        {empty ? (
          <EmptyCart compact onNavigate={closeDrawer} />
        ) : (
          <div className="flex flex-col gap-2">
            <WholesaleProgress totals={totals} />
            <ul>
              {lines.map((line, index) => (
                <CartLineItem
                  key={line.lineId}
                  line={line}
                  onNavigate={closeDrawer}
                  onRemove={() => lineRemoved(line, index)}
                  onSizeChange={sizeChanged}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export function CartButton() {
  const { totals, openDrawer } = useCart();
  return (
    <button
      type="button"
      onClick={openDrawer}
      className="relative grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-surface-raised hover:text-gold"
    >
      <Icon name="bag" label={`Abrir cesta (${describeQuantity(totals)})`} />
      {totals.itemCount > 0 ? (
        <span
          aria-hidden
          className="absolute top-1 right-1 grid min-w-5 place-items-center rounded-full bg-gold px-1 font-display text-2xs font-extrabold text-ink tabular-nums"
        >
          {totals.itemCount > 99 ? '99+' : totals.itemCount}
        </span>
      ) : null}
    </button>
  );
}
