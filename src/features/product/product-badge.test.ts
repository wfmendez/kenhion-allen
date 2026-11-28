import { collections } from '@/data/collections';
import { products } from '@/data/products';
import type { Product } from '@/lib/schemas/product';
import { distinctBadge } from './product-badge';

const kaElite = collections[0]!;
const short = products[0]!;

describe('distinctBadge', () => {
  it('oculta la insignia que repite el nombre de la colección (sin importar mayúsculas)', () => {
    expect(short.badge).toBe('KA Elite');
    expect(distinctBadge(short, kaElite)).toBeNull();
  });

  it('sin colección compara con el slug de la colección del producto', () => {
    const product: Product = { ...short, badge: 'ka-elite' };
    expect(distinctBadge(product)).toBeNull();
  });

  it('muestra una insignia propia', () => {
    const product: Product = { ...short, badge: 'Nuevo' };
    expect(distinctBadge(product, kaElite)).toBe('Nuevo');
  });
});
