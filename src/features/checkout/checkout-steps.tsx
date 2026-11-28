import { Fragment } from 'react';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';

const STEPS = ['Cesta', 'Tus datos', 'Comprobante y WhatsApp'] as const;

/**
 * Indicador de pasos de la compra (cesta → datos → comprobante y WhatsApp). El paso actual va en
 * dorado sólido con aria-current="step"; los completados, con borde dorado y check.
 */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol
      aria-label="Pasos de la compra"
      className="flex w-full max-w-xl items-center gap-2 sm:gap-3"
    >
      {STEPS.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <Fragment key={label}>
            {i > 0 ? (
              <li
                aria-hidden
                className={cn('h-px min-w-3 flex-1', done || active ? 'bg-gold/50' : 'bg-line')}
              />
            ) : null}
            <li
              aria-current={active ? 'step' : undefined}
              // El paso actual puede partir su etiqueta en dos líneas en pantallas estrechas.
              className={cn('flex items-center gap-2', active ? 'min-w-0' : 'shrink-0')}
            >
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full font-display text-xs font-bold tabular-nums',
                  active && 'bg-gold text-ink',
                  done && 'border border-gold/50 text-gold',
                  !active && !done && 'border border-line-strong text-fg-muted',
                )}
              >
                {done ? <Icon name="check" size={14} strokeWidth={2.4} /> : step}
              </span>
              <span
                className={cn(
                  'font-display text-2xs font-bold tracking-label uppercase',
                  active ? 'text-fg' : 'text-fg-muted',
                  // En móvil solo se lee el paso actual: los demás quedan como círculos.
                  !active && 'max-sm:sr-only',
                )}
              >
                {label}
                {done ? <span className="sr-only"> (completado)</span> : null}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
