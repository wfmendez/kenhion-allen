'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';
import { PHOTO_QUALITY } from '@/lib/images';
import { getProductColor, type Collection, type Product } from '@/lib/schemas/product';
import { AddToCartPanel } from './add-to-cart-panel';
import { ColorSelector } from './color-selector';
import { distinctBadge } from './product-badge';

/**
 * Ficha de producto interactiva: el color elegido se comparte entre la galería de fotos
 * y el panel de compra. `info`, `sizeGuide` y `footer` llegan renderizados desde el servidor.
 */
export function ProductPurchase({
  product,
  collection,
  info,
  sizeGuide,
  footer,
}: {
  product: Product;
  collection?: Collection;
  info: ReactNode;
  sizeGuide: ReactNode;
  footer: ReactNode;
}) {
  const [color, setColor] = useState(product.colors[0]!.slug);
  const [activeIndex, setActiveIndex] = useState(0);

  const colorOption = getProductColor(product, color);
  const images = [...colorOption.images, ...product.lifestyleImages];
  const current = images[activeIndex] ? activeIndex : 0;
  const active = images[current]!;
  // Solo las fotos de estudio se funden con el fondo marfil; las de acción se ven tal cual.
  const isStudio = (i: number) => i < colorOption.images.length;
  const badge = distinctBadge(product, collection);

  const handleColorChange = (slug: string) => {
    setColor(slug);
    setActiveIndex(0); // al cambiar de color se vuelve a la foto principal de ese color
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14 lg:pt-8">
      <div className="flex min-w-0 flex-col gap-3">
        {/* En móvil el visor es cuadrado: nombre y precio entran completos en el primer pantallazo. */}
        <div className="relative photo-studio aspect-square max-h-[56svh] overflow-hidden rounded-card border border-line sm:aspect-[2/3] sm:max-h-none">
          <Image
            key={active.src}
            src={active.src}
            alt={active.alt}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1280px) 640px, (min-width: 1024px) 55vw, 100vw"
            quality={PHOTO_QUALITY}
            className={cn(
              'animate-fade-in',
              // En móvil el visor es 1:1 y la foto de estudio 2:3: se muestra entera (los lados
              // se funden con el fondo marfil) en lugar de recortar la prenda arriba y abajo.
              isStudio(current)
                ? 'object-contain mix-blend-multiply sm:object-cover'
                : // Fotos de acción verticales: el recorte se ancla arriba para no cortar la cabeza.
                  'object-cover object-top',
            )}
          />
          {badge ? (
            <Badge
              tone={product.compareAtPriceCents ? 'red' : 'gold'}
              className="absolute top-4 left-4"
            >
              {badge}
            </Badge>
          ) : null}
          {/* Las miniaturas ya anuncian "Ver foto n": el contador es solo visual. */}
          <span
            aria-hidden
            className="absolute right-3 bottom-3 rounded-full bg-ink/75 px-2.5 py-0.5 font-display text-2xs font-bold tracking-label text-fg tabular-nums"
          >
            {current + 1} / {images.length}
          </span>
        </div>

        {/* Tira con scroll propio: nunca deja una miniatura huérfana en otra fila. */}
        <ul
          aria-label="Fotos del producto"
          className="-m-1 flex snap-x [scrollbar-width:thin] gap-2 overflow-x-auto p-1 pb-2"
        >
          {images.map((image, i) => (
            <li key={image.src} className="w-16 shrink-0 snap-start sm:w-20">
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`Ver foto ${i + 1}: ${image.alt}`}
                aria-current={i === current ? 'true' : undefined}
                className={cn(
                  'relative photo-studio block aspect-[2/3] w-full overflow-hidden rounded-control border-2 transition-colors',
                  i === current ? 'border-gold' : 'border-line hover:border-gold/50',
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="80px"
                  className={cn('object-cover', isStudio(i) && 'mix-blend-multiply')}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
        {info}
        <div className="flex flex-col gap-6 border-t border-line pt-6">
          <ColorSelector colors={product.colors} value={color} onChange={handleColorChange} />
          <AddToCartPanel product={product} color={color} sizeGuide={sizeGuide} />
        </div>
        {footer}
      </div>
    </div>
  );
}
