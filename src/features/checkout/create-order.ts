import { calculateTotals, type ResolvedCartLine } from '@/features/cart/pricing';
import { generateOrderNumber } from '@/lib/order-number';
import type { Customer } from '@/lib/schemas/customer';
import type { Order } from '@/lib/schemas/order';
import type { Collection } from '@/lib/schemas/product';
import { orderDiscountRate, toOrderItems } from './order-items';

/** Arma el pedido a partir del carrito y del cliente validado. Función pura (fecha y azar inyectables). */
export function createOrder({
  lines,
  collections,
  customer,
  now = new Date(),
  random = Math.random,
}: {
  lines: ResolvedCartLine[];
  collections: Collection[];
  customer: Customer;
  now?: Date;
  random?: () => number;
}): Order {
  if (lines.length === 0) throw new Error('No se puede crear un pedido con la cesta vacía');

  const totals = calculateTotals(lines);

  return {
    number: generateOrderNumber(now, random),
    createdAt: now.toISOString(),
    customer,
    items: toOrderItems(lines, collections),
    totals: {
      itemCount: totals.itemCount,
      wholesalePieces: totals.wholesalePieces,
      subtotalCents: totals.subtotalCents,
      discountCents: totals.discountCents,
      totalCents: totals.totalCents,
      isWholesale: totals.isWholesale,
      discountRate: orderDiscountRate(totals.isWholesale),
    },
  };
}
