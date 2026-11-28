'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Modal } from '@/components/ui/dialog';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Icon } from '@/components/ui/icon';
import { useCart } from '@/features/cart/cart-context';
import { buildCatalogQuery } from '@/features/catalog/catalog-params';
import { filterProducts } from '@/features/catalog/filter-products';
import { formatUSD } from '@/lib/money';
import { productPath, shopPath } from '@/lib/routes';
import { getPrimaryImage, type Product } from '@/lib/schemas/product';

const MAX_RESULTS = 6;

/** Fila de resultado: miniatura de estudio, nombre y precio. */
function ResultList({ items, onSelect }: { items: Product[]; onSelect: () => void }) {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {items.map((p) => (
        <li key={p.id}>
          <Link
            href={productPath(p.slug)}
            onClick={onSelect}
            className="flex items-center gap-4 py-3 hover:text-gold"
          >
            <span className="relative photo-studio size-14 shrink-0 overflow-hidden rounded-control">
              <Image
                src={getPrimaryImage(p).src}
                alt=""
                fill
                sizes="56px"
                className="object-cover mix-blend-multiply"
              />
            </span>
            <span className="flex-1 font-display text-sm font-bold">{p.name}</span>
            <span className="text-sm text-gold">{formatUSD(p.priceCents)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Búsqueda rápida del header: anclada arriba en móvil (el teclado no tapa los resultados), con
 * las prendas del catálogo a la vista antes de escribir, resultados al escribir y Enter para ver
 * todo en la tienda.
 */
export function SearchButton() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { products, collections } = useCart();
  const router = useRouter();
  const hasQuery = query.trim() !== '';
  const results = hasQuery ? filterProducts(products, { query }).slice(0, MAX_RESULTS) : [];
  const collectionName = collections.length === 1 ? collections[0]!.name : '';

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-surface-raised hover:text-gold"
      >
        <Icon name="search" label="Buscar prendas" />
      </button>
      <Modal open={open} onClose={close} title="Buscar prendas" hideTitle placement="top">
        {/* El campo deja sitio a la X de cerrar; los resultados usan todo el ancho. */}
        <form
          role="search"
          className="pr-12"
          onSubmit={(e) => {
            e.preventDefault();
            close();
            router.push(`${shopPath}${buildCatalogQuery({ query })}`);
          }}
        >
          <label className="relative block">
            <span className="sr-only">Buscar prendas</span>
            <Icon
              name="search"
              size={20}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gold"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué estás buscando?"
              autoFocus
              // Sin la X nativa de borrar: junto a la X de cerrar eran dos X iguales en la misma fila.
              className="w-full rounded-full border border-line-strong bg-ink py-3.5 pr-4 pl-12 text-base transition-[border-color,box-shadow] placeholder:text-fg-subtle hover:border-fg-subtle focus:border-gold focus:shadow-focus focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
          </label>
        </form>
        <div className="mt-5" aria-live="polite">
          {!hasQuery ? (
            <div className="flex flex-col gap-2">
              <Eyebrow as="div">{`Prendas ${collectionName}`.trim()}</Eyebrow>
              <ResultList items={products.slice(0, MAX_RESULTS)} onSelect={close} />
            </div>
          ) : results.length === 0 ? (
            <p className="text-sm text-fg-muted">Sin resultados para “{query}”.</p>
          ) : (
            <ResultList items={results} onSelect={close} />
          )}
        </div>
      </Modal>
    </>
  );
}
