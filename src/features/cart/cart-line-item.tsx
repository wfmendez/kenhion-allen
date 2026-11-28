'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { controlClasses, SelectChevron } from '@/components/ui/field';
import { Price } from '@/components/ui/price';
import { SIZES, type Size } from '@/config/business';
import { QuantityPicker } from '@/features/product/quantity-picker';
import { formatUSD } from '@/lib/money';
import { productPath } from '@/lib/routes';
import { useCart } from './cart-context';
import { getLineId } from './cart-reducer';
import type { ResolvedCartLine } from './pricing';

export function CartLineItem({
  line,
  onNavigate,
  onRemove,
  onSizeChange,
}: {
  line: ResolvedCartLine;
  onNavigate?: () => void;
  /** Se llama justo antes de quitar la línea (Eliminar o cantidad a 0), para mover el foco. */
  onRemove?: () => void;
  /** Se llama con el lineId de la talla nueva antes de cambiarla (la fila se remonta). */
  onSizeChange?: (nextLineId: string) => void;
}) {
  const { setQty, changeSize, removeItem, collections } = useCart();
  const { product } = line;
  const collection = collections.find((c) => c.slug === product.collection);

  return (
    <li className="flex gap-4 border-b border-line py-5 last:border-0">
      <Link
        href={productPath(product.slug)}
        onClick={onNavigate}
        className="relative photo-studio size-24 shrink-0 overflow-hidden rounded-control"
        tabIndex={-1}
        aria-hidden
      >
        <Image
          src={line.image.src}
          alt=""
          fill
          sizes="96px"
          className="object-cover mix-blend-multiply"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={productPath(product.slug)}
              onClick={onNavigate}
              className="block truncate font-display text-sm font-bold hover:text-gold"
              data-cart-line-name=""
            >
              {product.name}
            </Link>
            <p className="text-xs text-fg-subtle">
              {collection?.name} · Color {line.colorOption.name}
            </p>
            {product.wholesaleUnits > 1 ? (
              <p className="text-xs text-gold">
                Cuenta como {product.wholesaleUnits} piezas al mayor
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => {
              onRemove?.();
              removeItem(line.lineId);
            }}
            className="grid size-8 shrink-0 place-items-center rounded-full text-fg-subtle hover:bg-surface hover:text-red-light"
          >
            <Icon
              name="close"
              size={16}
              label={`Eliminar ${product.name} ${line.colorOption.name} talla ${line.size}`}
            />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-fg-muted">
            Talla
            <span className="relative">
              <select
                value={line.size}
                data-cart-size-select={line.lineId}
                onChange={(e) => {
                  const size = e.target.value as Size;
                  onSizeChange?.(getLineId({ ...line, size }));
                  changeSize(line.lineId, size);
                }}
                className={controlClasses({
                  size: 'sm',
                  className: 'appearance-none font-display font-bold',
                })}
              >
                {SIZES.filter((s) => product.sizes.includes(s)).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <SelectChevron size={14} className="right-2.5" />
            </span>
          </label>
          <QuantityPicker
            size="sm"
            value={line.qty}
            min={0}
            onChange={(qty) => {
              if (qty <= 0) onRemove?.();
              setQty(line.lineId, qty);
            }}
            label={`${product.name} ${line.colorOption.name} talla ${line.size}`}
          />
        </div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <Price cents={line.lineTotalCents} size="sm" />
          {line.qty > 1 ? (
            <span className="text-xs text-fg-subtle tabular-nums">
              {line.qty} × {formatUSD(product.priceCents)}
            </span>
          ) : null}
        </p>
      </div>
    </li>
  );
}
