'use client';

import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { WHOLESALE_PERCENT, type Size } from '@/config/business';
import { useCart } from '@/features/cart/cart-context';
import { defaultSizeFor, unitsToReachWholesale } from '@/features/cart/pricing';
import type { Product } from '@/lib/schemas/product';
import { QuantityPicker } from './quantity-picker';
import { SizeSelector } from './size-selector';

/**
 * Panel de compra de la ficha de producto: talla (con la guía al lado), cantidad y CTA en una
 * fila, y el pedido al mayor como acción secundaria.
 */
export function AddToCartPanel({
  product,
  color,
  sizeGuide,
}: {
  product: Product;
  color: string;
  /** Botón de la guía de tallas: va junto a la etiqueta de la talla. */
  sizeGuide?: ReactNode;
}) {
  const { addItem } = useCart();
  const [size, setSize] = useState<Size>(() => defaultSizeFor(product));
  const [qty, setQty] = useState(1);
  const wholesaleQty = unitsToReachWholesale(product);
  const sizeLabelId = useId();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span id={sizeLabelId} className="text-xs font-medium text-fg-muted">
            Selecciona tu talla
          </span>
          {sizeGuide}
        </div>
        <SizeSelector
          sizes={product.sizes}
          value={size}
          onChange={setSize}
          labelledBy={sizeLabelId}
        />
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-3">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-fg-muted">Cantidad</span>
          <QuantityPicker value={qty} onChange={setQty} label={product.name} size="lg" />
        </div>
        <Button
          size="lg"
          fullWidth
          className="px-4 whitespace-nowrap sm:px-8"
          onClick={() => addItem(product, color, size, qty, { openCart: true })}
        >
          <Icon name="bag" size={18} className="max-sm:hidden" /> Añadir a la cesta
        </Button>
      </div>

      <div className="flex flex-col items-start gap-3 rounded-card border border-gold/30 bg-gold-tint p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-fg">
          Llévalo al mayor:{' '}
          <strong className="font-semibold text-gold">{WHOLESALE_PERCENT}% menos</strong>
        </p>
        <Button
          size="md"
          variant="outline"
          className="shrink-0"
          onClick={() => addItem(product, color, size, wholesaleQty, { openCart: true })}
        >
          Pedir al mayor ({wholesaleQty} uds) · −{WHOLESALE_PERCENT}%
        </Button>
      </div>
    </div>
  );
}
