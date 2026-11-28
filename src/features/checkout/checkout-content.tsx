'use client';

import Image from 'next/image';
import { ButtonLink } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { useCart } from '@/features/cart/cart-context';
import { CartLoading } from '@/features/cart/cart-loading';
import { CartTotalsList, WholesaleProgress } from '@/features/cart/cart-summary';
import { EmptyCart } from '@/features/cart/empty-cart';
import { describeQuantity, type ResolvedCartLine } from '@/features/cart/pricing';
import { formatUSD } from '@/lib/money';
import { cartPath } from '@/lib/routes';
import { CheckoutForm } from './checkout-form';

/** Líneas del pedido con miniatura: resumen plegable en móvil y panel lateral. */
function OrderSummaryLines({ lines }: { lines: ResolvedCartLine[] }) {
  return (
    <ul className="flex flex-col divide-y divide-line text-sm">
      {lines.map((line) => (
        <li key={line.lineId} className="flex items-center gap-3 py-3">
          <span className="relative photo-studio size-12 shrink-0 overflow-hidden rounded-control">
            <Image
              src={line.image.src}
              alt=""
              fill
              sizes="48px"
              className="object-cover mix-blend-multiply"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{line.product.name}</span>
            <span className="text-xs text-fg-subtle tabular-nums">
              {line.colorOption.name} · Talla {line.size} · {line.qty} ×{' '}
              {formatUSD(line.product.priceCents)}
            </span>
          </span>
          <span className="shrink-0 tabular-nums">{formatUSD(line.lineTotalCents)}</span>
        </li>
      ))}
    </ul>
  );
}

const NEXT_STEPS: { icon: IconName; text: string }[] = [
  { icon: 'download', text: 'Descargas tu comprobante en PDF' },
  { icon: 'whatsapp', text: 'Nos lo envías por WhatsApp' },
  { icon: 'truck', text: 'Te confirmamos pago y envío' },
];

/** Qué pasa al confirmar: anticipa que no hay cobro en la web. */
function WhatHappensNext() {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-5">
      <h3 className="font-display text-2xs font-bold tracking-label text-fg-muted uppercase">
        Qué pasa después
      </h3>
      <ol className="flex flex-col gap-2.5 text-sm">
        {NEXT_STEPS.map((step) => (
          <li key={step.text} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
              <Icon name={step.icon} size={16} />
            </span>
            {step.text}
          </li>
        ))}
      </ol>
      <p className="text-xs text-fg-subtle">En esta página no se cobra nada.</p>
    </div>
  );
}

export function CheckoutContent() {
  const { hydrated, lines, totals } = useCart();

  // En el servidor y durante la hidratación la cesta todavía no se ha leído: no es "vacía".
  if (!hydrated) return <CartLoading />;
  if (lines.length === 0) return <EmptyCart />;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
      {/* Móvil: el total arriba, sin bajar 2.700px; el detalle se despliega. */}
      <details className="group card lg:hidden">
        {/* Etiqueta corta en mayúsculas y el recuento en texto normal debajo: no se parte. */}
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <Icon
              name="chevronDown"
              size={16}
              className="shrink-0 text-gold transition-transform group-open:rotate-180"
            />
            <span className="flex flex-col">
              <span className="font-display text-2xs font-bold tracking-label uppercase">
                Ver resumen
              </span>
              <span className="text-xs text-fg-muted">{describeQuantity(totals)}</span>
            </span>
          </span>
          <span className="font-display text-base font-extrabold text-gold tabular-nums">
            {formatUSD(totals.totalCents)}
          </span>
        </summary>
        <div className="flex flex-col gap-4 border-t border-line px-4 pb-4">
          <OrderSummaryLines lines={lines} />
          <WholesaleProgress totals={totals} />
        </div>
      </details>

      <section aria-label="Datos del pedido" className="card p-6 sm:p-8">
        <CheckoutForm />
      </section>

      <aside className="flex h-fit flex-col gap-5 card p-6 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="panel-title">Tu pedido</h2>
          <ButtonLink href={cartPath} variant="ghost" size="sm">
            Editar
          </ButtonLink>
        </div>
        <OrderSummaryLines lines={lines} />
        <WholesaleProgress totals={totals} />
        <CartTotalsList totals={totals} />
        <WhatHappensNext />
      </aside>
    </div>
  );
}
