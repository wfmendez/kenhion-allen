import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { choiceClasses } from '@/components/ui/choice';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { SizeGuideButton } from '@/features/size-guide/size-guide-button';
import { ProductGrid } from '@/features/product/product-card';
import { cn } from '@/lib/cn';
import { collectionPath, shopPath } from '@/lib/routes';
import type { Collection, CollectionSlug, Product } from '@/lib/schemas/product';
import {
  buildCatalogQuery,
  genderOptionsFor,
  parseCatalogParams,
  sortLabels,
  sortToParam,
  type SearchParams,
} from './catalog-params';
import { countByCollection, filterProducts, type SortOption } from './filter-products';
import { SortSelect } from './sort-select';

/** Vista de catálogo compartida por /tienda y /tienda/[coleccion]. Renderiza en el servidor. */
export function CatalogView({
  products,
  collections,
  activeCollection,
  searchParams,
}: {
  products: Product[];
  collections: Collection[];
  activeCollection: CollectionSlug | 'all';
  searchParams: SearchParams;
}) {
  const filters = parseCatalogParams(searchParams);
  const results = filterProducts(products, { ...filters, collection: activeCollection });
  const counts = countByCollection(products);
  const basePath = activeCollection === 'all' ? shopPath : collectionPath(activeCollection);
  const hasFilters = filters.gender !== 'all' || filters.query !== '';
  const genderOptions = genderOptionsFor(products);
  // Con una sola colección las pestañas no aportan nada: se ocultan.
  const showCollectionTabs = collections.length > 1;

  const tabs: { slug: CollectionSlug | 'all'; label: string; href: string }[] = [
    { slug: 'all', label: 'Todo', href: shopPath },
    ...collections.map((c) => ({ slug: c.slug, label: c.name, href: collectionPath(c.slug) })),
  ];

  return (
    <div className="flex flex-col gap-6">
      {showCollectionTabs ? (
        <nav aria-label="Colecciones" className="-mx-4 overflow-x-auto px-4">
          <ul className="flex min-w-max gap-2">
            {tabs.map((tab) => {
              const active = tab.slug === activeCollection;
              return (
                <li key={tab.slug}>
                  <Link
                    href={`${tab.href}${buildCatalogQuery(filters)}`}
                    aria-current={active ? 'page' : undefined}
                    className={choiceClasses({
                      selected: active,
                      className:
                        'inline-flex min-h-10 items-center gap-2 rounded-full px-4 font-display text-2xs font-bold tracking-label uppercase',
                    })}
                  >
                    {tab.label}
                    <span
                      className={cn(
                        'rounded-full px-1.5 text-2xs',
                        active ? 'bg-gold/15' : 'bg-surface-raised',
                      )}
                    >
                      {counts[tab.slug] ?? 0}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      {/* Barra ligera: filetes arriba y abajo en lugar de caja (para 3 prendas, la caja pesaba más que el catálogo). */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-line py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          <p className="text-xs text-fg-subtle" aria-live="polite">
            {results.length} {results.length === 1 ? 'prenda' : 'prendas'}
            {filters.query ? (
              <>
                {' '}
                para <strong className="text-fg">“{filters.query}”</strong>
              </>
            ) : null}
          </p>
          <div
            role="group"
            aria-label="Género"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
          >
            {genderOptions.map((opt) => {
              const active = filters.gender === opt.value;
              return (
                <Link
                  key={opt.value}
                  href={`${basePath}${buildCatalogQuery({ ...filters, gender: opt.value })}`}
                  aria-current={active ? 'true' : undefined}
                  className={choiceClasses({
                    selected: active,
                    className:
                      'inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-xs font-medium',
                  })}
                >
                  {opt.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 sm:w-auto">
          <SortSelect
            basePath={basePath}
            filters={filters}
            options={Object.entries(sortLabels) as [SortOption, string][]}
          />
          {/* Formulario GET: funciona sin JavaScript y deja la búsqueda en la URL. */}
          <form action={basePath} method="get" role="search" className="w-full sm:w-64 lg:w-72">
            {filters.gender !== 'all' ? (
              <input type="hidden" name="genero" value={filters.gender.toLowerCase()} />
            ) : null}
            {filters.sort !== 'featured' ? (
              <input type="hidden" name="orden" value={sortToParam(filters.sort)} />
            ) : null}
            <label className="relative block">
              <span className="sr-only">Buscar prendas</span>
              <Icon
                name="search"
                size={16}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-fg-subtle"
              />
              {/*
                La página se reutiliza entre /tienda?q=a y /tienda?q=b (Next no incluye la búsqueda en
                la key del segmento): la key recrea el campo para que muestre la consulta actual.
              */}
              <input
                key={filters.query}
                type="search"
                name="q"
                defaultValue={filters.query}
                placeholder="Buscar: short, franela, conjunto…"
                className="w-full rounded-full border border-line-strong bg-ink py-2 pr-4 pl-10 text-sm transition-[border-color,box-shadow] placeholder:text-fg-subtle hover:border-fg-subtle focus:border-gold focus:shadow-focus focus:outline-none"
              />
            </label>
          </form>
          {/* En móvil la guía está en la ficha, junto a la talla: aquí solo ocuparía una fila más. */}
          <div className="hidden sm:block">
            <SizeGuideButton />
          </div>
        </div>
      </div>

      <h2 className="sr-only">Prendas</h2>
      {results.length > 0 ? (
        <ProductGrid products={results} collections={collections} priorityCount={4} />
      ) : (
        <EmptyState
          icon="search"
          title="No encontramos coincidencias"
          action={
            hasFilters ? (
              <ButtonLink href={basePath} variant="outline">
                Quitar filtros
              </ButtonLink>
            ) : null
          }
        >
          Prueba con otra palabra o quita los filtros.
        </EmptyState>
      )}
    </div>
  );
}
