import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { cn } from '@/lib/cn';
import { formatUSD, percentOf } from '@/lib/money';
import { describeQuantity, type CartTotals } from './pricing';

/** Barra de progreso hacia el descuento al mayor. */
export function WholesaleProgress({ totals }: { totals: CartTotals }) {
  const progress = Math.min(1, totals.wholesalePieces / WHOLESALE.minQty);
  return (
    <div
      className={cn(
        'rounded-card border p-4 text-sm',
        totals.isWholesale ? 'border-success/40 bg-success/10' : 'border-gold/30 bg-gold/5',
      )}
    >
      <p className={totals.isWholesale ? 'text-success' : 'text-fg-muted'}>
        {totals.isWholesale ? (
          <>
            <strong>¡Precio al mayor activado!</strong> Tienes {WHOLESALE_PERCENT}% de descuento.
          </>
        ) : (
          <>
            Añade <strong className="text-gold">{totals.itemsToWholesale}</strong>{' '}
            {totals.itemsToWholesale === 1 ? 'pieza' : 'piezas'} más y obtén{' '}
            <strong className="text-gold">{WHOLESALE_PERCENT}% al mayor</strong>.
          </>
        )}
      </p>
      <p className={cn('mt-1 text-xs', totals.isWholesale ? 'text-success' : 'text-fg-subtle')}>
        {totals.isWholesale
          ? `Ahorras ${formatUSD(totals.discountCents)} en este pedido.`
          : `Con el ${WHOLESALE_PERCENT}% ahorrarías ${formatUSD(percentOf(totals.subtotalCents, WHOLESALE.rate))} sobre lo que ya llevas.`}
      </p>
      <div
        role="progressbar"
        aria-label="Progreso hacia el descuento al mayor"
        aria-valuemin={0}
        aria-valuemax={WHOLESALE.minQty}
        aria-valuenow={Math.min(totals.wholesalePieces, WHOLESALE.minQty)}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            totals.isWholesale ? 'bg-success' : 'bg-gold-gradient',
          )}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Totales que se muestran: los de la cesta viva o los guardados en un pedido confirmado. */
export type TotalsSummary = Pick<
  CartTotals,
  'itemCount' | 'wholesalePieces' | 'subtotalCents' | 'discountCents' | 'totalCents' | 'isWholesale'
>;

/**
 * Subtotal, descuento al mayor y total. `compact` reduce el espacio y la cifra del total para
 * el pie fijo de la cesta lateral.
 */
export function CartTotalsList({
  totals,
  compact = false,
}: {
  totals: TotalsSummary;
  compact?: boolean;
}) {
  return (
    <dl className={cn('flex flex-col text-sm tabular-nums', compact ? 'gap-1' : 'gap-2')}>
      <div className="flex justify-between text-fg-muted">
        <dt>Subtotal ({describeQuantity(totals)})</dt>
        <dd>{formatUSD(totals.subtotalCents)}</dd>
      </div>
      {totals.isWholesale ? (
        <div className="flex justify-between text-success">
          <dt>Descuento al mayor ({WHOLESALE_PERCENT}%)</dt>
          <dd>−{formatUSD(totals.discountCents)}</dd>
        </div>
      ) : null}
      <div
        className={cn(
          'flex items-baseline justify-between border-t border-line',
          compact ? 'mt-1 pt-2' : 'mt-2 pt-3',
        )}
      >
        <dt className="font-display text-xs font-bold tracking-label uppercase">Total</dt>
        <dd
          className={cn('font-display font-extrabold text-gold', compact ? 'text-xl' : 'text-2xl')}
        >
          {formatUSD(totals.totalCents)} <span className="text-xs text-fg-subtle">USD</span>
        </dd>
      </div>
    </dl>
  );
}
