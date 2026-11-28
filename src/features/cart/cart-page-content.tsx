'use client';

import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { shippingSummary } from '@/data/shipping';
import { WhatsAppCheckoutButton } from '@/features/checkout/whatsapp-checkout-button';
import { formatUSD } from '@/lib/money';
import { checkoutPath, shopPath } from '@/lib/routes';
import { useCart } from './cart-context';
import { CartLineItem } from './cart-line-item';
import { CartLoading } from './cart-loading';
import { CartTotalsList, WholesaleProgress } from './cart-summary';
import { EmptyCart } from './empty-cart';
import { describeQuantity } from './pricing';
import { useCartFocus } from './use-cart-focus';

export function CartPageContent() {
  const { hydrated, lines, totals, clear } = useCart();
  const { containerRef, status, lineRemoved, sizeChanged, cleared } = useCartFocus(lines);
  const [confirmClear, setConfirmClear] = useState(false);

  // En el servidor y durante la hidratación la cesta todavía no se ha leído: no es "vacía".
  if (!hydrated) return <CartLoading />;

  return (
    <div ref={containerRef}>
      <p role="status" className="sr-only">
        {status}
      </p>
      {lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section aria-label="Prendas en la cesta" className="flex flex-col gap-4">
            <WholesaleProgress totals={totals} />
            <ul className="card px-5">
              {lines.map((line, index) => (
                <CartLineItem
                  key={line.lineId}
                  line={line}
                  onRemove={() => lineRemoved(line, index)}
                  onSizeChange={sizeChanged}
                />
              ))}
            </ul>
            <div className="flex items-center justify-between gap-3">
              <ButtonLink href={shopPath} variant="ghost" className="-ml-4">
                ← Seguir comprando
              </ButtonLink>
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-11 items-center px-1 text-xs text-fg-subtle underline underline-offset-4 transition-colors hover:text-red-light"
              >
                Vaciar cesta
              </button>
            </div>
          </section>

          <aside className="flex h-fit flex-col gap-5 card p-6 lg:sticky lg:top-24">
            <h2 className="panel-title">Resumen del pedido</h2>
            <CartTotalsList totals={totals} />
            <ButtonLink href={checkoutPath} size="lg" fullWidth>
              Finalizar compra
            </ButtonLink>
            <WhatsAppCheckoutButton className="self-center" />
            <p className="flex items-start gap-2 text-xs text-fg-subtle">
              <Icon name="truck" size={16} className="shrink-0 text-gold" />
              {shippingSummary}
            </p>
          </aside>

          {/* Móvil: total y CTA siempre a la vista. El body reserva su alto (data-bottom-bar). */}
          <div
            data-bottom-bar=""
            className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-gold/25 bg-ink/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
          >
            <p className="flex flex-col leading-tight">
              <span className="font-display text-2xs font-bold tracking-label text-fg-muted uppercase">
                Total
              </span>
              <span className="font-display text-xl font-extrabold text-gold tabular-nums">
                {formatUSD(totals.totalCents)}
              </span>
            </p>
            <ButtonLink href={checkoutPath} size="md">
              Finalizar compra
            </ButtonLink>
          </div>
        </div>
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="¿Vaciar la cesta?"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setConfirmClear(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmClear(false);
                cleared();
                clear();
              }}
            >
              Vaciar cesta
            </Button>
          </div>
        }
      >
        <p className="text-fg-muted">
          Se quitarán {describeQuantity(totals)}. Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  );
}
