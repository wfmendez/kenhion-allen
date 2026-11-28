'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Price } from '@/components/ui/price';
import { cn } from '@/lib/cn';
import { PHOTO_QUALITY, productCardSizes } from '@/lib/images';
import { productPath } from '@/lib/routes';
import { getPrimaryImage, type Collection, type Product } from '@/lib/schemas/product';
import { distinctBadge } from './product-badge';
import { QuickAdd } from './quick-add';

/** Tarjeta del catálogo. Es cliente porque la foto cambia con el color elegido. */
export function ProductCard({
  product,
  collection,
  priority = false,
  sizes = productCardSizes(4),
}: {
  product: Product;
  collection?: Collection;
  priority?: boolean;
  /** Atributo `sizes` de la foto; debe reflejar el ancho real de la tarjeta. */
  sizes?: string;
}) {
  const [color, setColor] = useState(product.colors[0]!.slug);
  const href = productPath(product.slug);
  const image = getPrimaryImage(product, color);
  const actionImage = product.lifestyleImages[0];
  const badge = distinctBadge(product, collection);

  return (
    <article className="group flex w-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow duration-300 hover:shadow-gold">
      <Link
        href={href}
        className="relative photo-studio block aspect-[2/3] overflow-hidden"
        tabIndex={-1}
        aria-hidden
      >
        <Image
          src={image.src}
          alt=""
          fill
          preload={priority}
          sizes={sizes}
          quality={PHOTO_QUALITY}
          className="object-cover mix-blend-multiply transition-transform duration-500 ease-lux motion-safe:group-hover:scale-[1.03]"
        />
        {/* Foto de acción al pasar el ratón (solo con hover real: en táctil no cambia). */}
        {actionImage ? (
          <Image
            src={actionImage.src}
            alt=""
            fill
            sizes={sizes}
            quality={PHOTO_QUALITY}
            className="object-cover object-top opacity-0 transition-[opacity,scale] duration-500 ease-lux group-hover:opacity-100 motion-safe:group-hover:scale-[1.03]"
          />
        ) : null}
        {badge ? (
          <Badge
            tone={product.compareAtPriceCents ? 'red' : 'gold'}
            className="absolute top-3 left-3"
          >
            {badge}
          </Badge>
        ) : product.wholesaleUnits > 1 ? (
          // En móvil la tarjeta mide ~165px: la insignia se acorta para no partirse en dos líneas.
          <Badge
            tone="gold"
            className="absolute top-2 left-2 whitespace-nowrap max-sm:px-2.5 sm:top-3 sm:left-3"
          >
            <span className="max-sm:hidden">Cuenta como</span> {product.wholesaleUnits} piezas
          </Badge>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <p className="font-display text-2xs font-bold tracking-label text-fg-subtle uppercase">
          {product.gender}
        </p>
        {/*
          El nombre se lee entero (3 líneas como mucho en móvil) y el precio va pegado a él; el
          espacio sobrante de la fila queda encima de los controles, que se alinean al fondo.
        */}
        <h3 className="line-clamp-3 font-display text-base leading-tight font-bold sm:text-lg">
          <Link href={href} className="hover:text-gold">
            {product.name}
          </Link>
        </h3>
        <Price cents={product.priceCents} compareAtCents={product.compareAtPriceCents} />
        <div className="mt-auto pt-2">
          <QuickAdd product={product} color={color} onColorChange={setColor} />
        </div>
      </div>
    </article>
  );
}

/** Con una fila de 2 (relacionados) cada tarjeta mide como mucho la mitad de max-w-3xl. */
const TWO_UP_SIZES = '(min-width: 768px) 372px, 50vw';

export function ProductGrid({
  products,
  collections,
  priorityCount = 0,
}: {
  products: Product[];
  collections: Collection[];
  priorityCount?: number;
}) {
  const bySlug = new Map(collections.map((c) => [c.slug, c]));
  const manyProducts = products.length > 3;
  const twoUp = products.length === 2;
  return (
    <ul
      className={cn(
        'grid w-full grid-cols-2 gap-3 sm:gap-6',
        twoUp ? 'md:mx-auto md:max-w-3xl' : 'md:grid-cols-3',
        // Con pocos productos, 3 columnas llenan la fila; con más, se pasa a 4.
        manyProducts && 'xl:grid-cols-4',
        // Tarjeta huérfana en la última fila de 2 columnas: centrada y con el mismo ancho.
        'max-md:[&>li:last-child:nth-child(odd)]:col-span-2 max-md:[&>li:last-child:nth-child(odd)]:justify-self-center',
        'max-sm:[&>li:last-child:nth-child(odd)]:w-[calc(50%-0.375rem)] sm:max-md:[&>li:last-child:nth-child(odd)]:w-[calc(50%-0.75rem)]',
      )}
    >
      {products.map((product, i) => (
        <li key={product.id} className="flex">
          <ProductCard
            product={product}
            collection={bySlug.get(product.collection)}
            priority={i < priorityCount}
            sizes={twoUp ? TWO_UP_SIZES : productCardSizes(manyProducts ? 4 : 3)}
          />
        </li>
      ))}
    </ul>
  );
}
