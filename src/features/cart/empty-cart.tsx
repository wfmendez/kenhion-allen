'use client';

import Image from 'next/image';
import Link from 'next/link';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { ButtonLink } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { cn } from '@/lib/cn';
import { PHOTO_QUALITY } from '@/lib/images';
import { productPath, shopPath } from '@/lib/routes';
import { getPrimaryImage } from '@/lib/schemas/product';
import { useCart } from './cart-context';

/**
 * Estado de cesta vacía único (página de cesta, checkout y cesta lateral). Con solo unas pocas
 * prendas, en lugar de un texto genérico muestra la colección entera para volver a comprar.
 * El título recibe el foco cuando la cesta se vacía desde la propia cesta (tabIndex -1).
 */
export function EmptyCart({
  compact = false,
  onNavigate,
}: {
  /** Versión para la cesta lateral: sin tarjeta y con menos aire. */
  compact?: boolean;
  /** Se llama al seguir un enlace (la cesta lateral se cierra). */
  onNavigate?: () => void;
}) {
  const { products, collections } = useCart();
  const collection = collections.length === 1 ? collections[0] : undefined;

  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'gap-4 py-6' : 'gap-5 card px-5 py-12 sm:px-8 sm:py-14',
      )}
    >
      <BrandEmblem className={cn('text-gold', compact ? 'h-12 w-10' : 'h-14 w-12')} />
      <div className="flex flex-col gap-1.5">
        <p tabIndex={-1} data-cart-empty-title="" className="font-display text-lg font-bold">
          Tu cesta está vacía
        </p>
        <p className="text-sm text-fg-muted">
          {collection ? `Descubre la colección ${collection.name}.` : 'Descubre nuestras prendas.'}
        </p>
      </div>

      {products.length > 0 ? (
        <ul
          className={cn(
            'grid w-full grid-cols-3 gap-3 text-left',
            compact ? 'max-w-sm' : 'max-w-lg',
          )}
        >
          {products.map((product) => (
            <li key={product.id} className="flex">
              {/* Columna a todo el alto de la fila: el precio baja al fondo y los tres comparten línea. */}
              <Link
                href={productPath(product.slug)}
                onClick={onNavigate}
                className="group flex w-full flex-col gap-2 rounded-control"
              >
                <span className="relative photo-studio block aspect-square overflow-hidden rounded-control">
                  <Image
                    src={getPrimaryImage(product).src}
                    alt=""
                    fill
                    sizes={compact ? '120px' : '(min-width: 640px) 160px, 30vw'}
                    quality={PHOTO_QUALITY}
                    className="object-cover mix-blend-multiply transition-transform duration-500 ease-lux motion-safe:group-hover:scale-[1.03]"
                  />
                </span>
                <span className="line-clamp-3 text-xs leading-snug font-medium text-fg group-hover:text-gold">
                  {product.name}
                </span>
                <Price cents={product.priceCents} size="sm" className="mt-auto" />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-xs text-fg-subtle">
        <span className="font-semibold text-gold">{WHOLESALE_PERCENT}% al mayor</span> desde{' '}
        {WHOLESALE.minQty} piezas
      </p>
      <ButtonLink href={shopPath} onClick={onNavigate} size={compact ? 'md' : 'lg'}>
        Ir a la tienda
      </ButtonLink>
    </div>
  );
}
