import { collections } from '@/data/collections';
import { products } from '@/data/products';
import { resolveCartLines } from '@/features/cart/pricing';
import { orderDiscountRate, quantitiesAfterOrder, toOrderItems } from './order-items';

const cart = resolveCartLines(
  [
    { productId: 13, color: 'verde', size: 'M', qty: 4 },
    { productId: 11, color: 'negro', size: 'S', qty: 2 },
  ],
  products,
);

describe('toOrderItems', () => {
  it('copia nombre, colección, color, talla y precios de cada línea', () => {
    const [first] = toOrderItems(cart, collections);
    expect(first).toEqual({
      productId: 13,
      name: cart[0]!.product.name,
      collectionName: 'KA ELITE',
      colorName: 'Verde',
      size: 'M',
      qty: 4,
      unitPriceCents: cart[0]!.product.priceCents,
      lineTotalCents: cart[0]!.product.priceCents * 4,
    });
  });

  it('solo guarda la tasa del mayoreo cuando aplica', () => {
    expect(orderDiscountRate(true)).toBe(0.15);
    expect(orderDiscountRate(false)).toBe(0);
  });
});

describe('quantitiesAfterOrder', () => {
  const items = toOrderItems(cart, collections);

  it('quita de la cesta exactamente lo que se pidió', () => {
    expect(quantitiesAfterOrder(cart, items)).toEqual([
      { lineId: cart[0]!.lineId, qty: 0 },
      { lineId: cart[1]!.lineId, qty: 0 },
    ]);
  });

  it('conserva lo que se añadió después de confirmar el pedido', () => {
    const later = resolveCartLines(
      [
        { productId: 13, color: 'verde', size: 'M', qty: 5 },
        { productId: 11, color: 'negro', size: 'S', qty: 2 },
        { productId: 12, color: 'negro', size: 'L', qty: 1 },
      ],
      products,
    );
    expect(quantitiesAfterOrder(later, items)).toEqual([
      { lineId: later[0]!.lineId, qty: 1 },
      { lineId: later[1]!.lineId, qty: 0 },
    ]);
  });

  it('no toca otras tallas ni colores del mismo producto', () => {
    const other = resolveCartLines(
      [{ productId: 13, color: 'verde', size: 'L', qty: 4 }],
      products,
    );
    expect(quantitiesAfterOrder(other, items)).toEqual([]);
  });
});
