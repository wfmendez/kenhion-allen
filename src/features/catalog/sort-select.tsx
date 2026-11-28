'use client';

import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import { controlClasses, SelectChevron } from '@/components/ui/field';
import { buildCatalogQuery } from './catalog-params';
import type { CatalogFilters, SortOption } from './filter-products';

export function SortSelect({
  basePath,
  filters,
  options,
}: {
  basePath: string;
  filters: Omit<CatalogFilters, 'collection'>;
  options: [SortOption, string][];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Mientras llega la página reordenada, el select muestra la opción elegida (no la anterior).
  const [optimisticSort, setOptimisticSort] = useOptimistic(filters.sort);
  return (
    <label className="flex items-center gap-2 text-xs text-fg-subtle">
      Ordenar
      <span className="relative">
        <select
          value={optimisticSort}
          aria-busy={pending}
          onChange={(e) => {
            const sort = e.target.value as SortOption;
            startTransition(() => {
              setOptimisticSort(sort);
              router.replace(`${basePath}${buildCatalogQuery({ ...filters, sort })}`, {
                scroll: false,
              });
            });
          }}
          className={controlClasses({ size: 'pill', className: 'appearance-none' })}
        >
          {options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <SelectChevron size={14} className="right-3.5" />
      </span>
    </label>
  );
}
