import { afterEach, describe, expect, it } from 'vitest';
import { markOrderDeducted, wasOrderDeducted } from './order-storage';

describe('marca de pedido descontado de la cesta', () => {
  afterEach(() => sessionStorage.clear());

  it('recuerda solo el último pedido cuyas prendas se quitaron', () => {
    expect(wasOrderDeducted('KA-20261128-ABCD')).toBe(false);
    markOrderDeducted('KA-20261128-ABCD');
    expect(wasOrderDeducted('KA-20261128-ABCD')).toBe(true);
    expect(wasOrderDeducted('KA-20261128-WXYZ')).toBe(false);
  });

  it('no guarda datos personales, solo el número de pedido', () => {
    markOrderDeducted('KA-20261128-ABCD');
    expect(Object.values({ ...sessionStorage })).toEqual(['KA-20261128-ABCD']);
  });
});
