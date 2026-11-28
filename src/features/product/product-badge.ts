import type { Collection, Product } from '@/lib/schemas/product';

/**
 * Insignia propia del producto, o null si solo repite el nombre de la colección
 * ("KA Elite" sobre una prenda de KA ELITE no aporta nada y ensucia la foto).
 */
export function distinctBadge(product: Product, collection?: Collection): string | null {
  const collectionName = collection?.name ?? product.collection;
  const badge = product.badge.trim();
  if (!badge || badge.toLowerCase() === collectionName.toLowerCase()) return null;
  return badge;
}
