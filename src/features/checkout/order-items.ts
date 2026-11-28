import { WHOLESALE } from '@/config/business';
import type { ResolvedCartLine } from '@/features/cart/pricing';
import type { OrderItem } from '@/lib/schemas/order';
import type { Collection } from '@/lib/schemas/product';

/**
 * Líneas de la cesta → ítems de pedido. Lo comparten el comprobante (createOrder) y el pedido
 * rápido por WhatsApp: si cambia el formato del ítem, ambos muestran lo mismo.
 */
export function toOrderItems(lines: ResolvedCartLine[], collections: Collection[]): OrderItem[] {
  const collectionName = new Map(collections.map((c) => [c.slug, c.name]));
  return lines.map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    collectionName: collectionName.get(line.product.collection) ?? line.product.collection,
    colorName: line.colorOption.name,
    size: line.size,
    qty: line.qty,
    unitPriceCents: line.product.priceCents,
    lineTotalCents: line.lineTotalCents,
  }));
}

/** Tasa de descuento que se guarda y se muestra: la del mayoreo solo si aplica. */
export function orderDiscountRate(isWholesale: boolean): number {
  return isWholesale ? WHOLESALE.rate : 0;
}

/**
 * Cantidades que quedan en la cesta tras enviar un pedido: resta solo las prendas del pedido
 * (mismo producto, color y talla). Así, si el cliente añadió prendas después de confirmar,
 * no se pierden al enviar el pedido anterior. Devuelve solo las líneas que cambian.
 */
export function quantitiesAfterOrder(
  lines: Pick<ResolvedCartLine, 'lineId' | 'qty' | 'size' | 'product' | 'colorOption'>[],
  items: Pick<OrderItem, 'productId' | 'colorName' | 'size' | 'qty'>[],
): { lineId: string; qty: number }[] {
  return lines.flatMap((line) => {
    const ordered = items
      .filter(
        (item) =>
          item.productId === line.product.id &&
          item.colorName === line.colorOption.name &&
          item.size === line.size,
      )
      .reduce((sum, item) => sum + item.qty, 0);
    return ordered > 0 ? [{ lineId: line.lineId, qty: Math.max(0, line.qty - ordered) }] : [];
  });
}
