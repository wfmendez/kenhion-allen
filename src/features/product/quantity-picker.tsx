'use client';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';

export function QuantityPicker({
  value,
  onChange,
  min = 1,
  max = 999,
  label,
  size = 'md',
}: {
  value: number;
  onChange: (qty: number) => void;
  min?: number;
  max?: number;
  /** Nombre del producto, para que el lector de pantalla diga "Cantidad de Short de caballero". */
  label: string;
  /** sm: cesta; md: por defecto; lg: junto al CTA grande de la ficha (misma altura). */
  size?: 'sm' | 'md' | 'lg';
}) {
  const btn = cn(
    'grid place-items-center text-fg-muted transition-colors hover:text-gold disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:text-fg-muted',
    size === 'sm' ? 'size-8' : size === 'lg' ? 'h-12.5 w-10 sm:w-12.5' : 'size-11',
  );
  return (
    <div
      role="group"
      aria-label={`Cantidad de ${label}`}
      className="inline-flex w-fit items-center self-start rounded-full border border-line-strong"
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
      >
        <Icon name="minus" size={16} label="Restar uno" />
      </button>
      <output
        aria-live="polite"
        className={cn(
          'text-center font-display font-bold',
          size === 'sm' ? 'w-7 text-sm' : size === 'lg' ? 'w-8 sm:w-10' : 'w-10',
        )}
      >
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
      >
        <Icon name="plus" size={16} label="Sumar uno" />
      </button>
    </div>
  );
}
