'use client';

import { useId } from 'react';
import { choiceClasses } from '@/components/ui/choice';
import type { Size } from '@/config/business';
import { cn } from '@/lib/cn';

/** Grupo de radio accesible con aspecto de píldoras. */
export function SizeSelector({
  sizes,
  value,
  onChange,
  compact = false,
  label = 'Talla',
  labelledBy,
}: {
  sizes: readonly Size[];
  value: Size;
  onChange: (size: Size) => void;
  compact?: boolean;
  label?: string;
  /**
   * id de una etiqueta visible fuera del grupo (p. ej. una cabecera con la guía de tallas al
   * lado). Sustituye a la <legend> como nombre del grupo.
   */
  labelledBy?: string;
}) {
  const name = useId();
  return (
    <fieldset
      aria-labelledby={labelledBy}
      className={cn(compact ? 'grid grid-cols-3 gap-1.5' : 'flex flex-wrap items-center gap-2')}
    >
      {labelledBy ? null : (
        <legend className={cn('mb-2 text-xs font-medium text-fg-muted', compact && 'sr-only')}>
          {label}
        </legend>
      )}
      {sizes.map((size) => (
        <label
          key={size}
          className={choiceClasses({
            selected: value === size,
            className: cn(
              'grid cursor-pointer place-items-center rounded-full font-display font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold',
              compact ? 'h-8 w-full text-2xs' : 'h-12 min-w-14 px-5 text-sm',
            ),
          })}
        >
          <input
            type="radio"
            name={name}
            value={size}
            checked={value === size}
            onChange={() => onChange(size)}
            className="sr-only"
          />
          {size}
        </label>
      ))}
    </fieldset>
  );
}
