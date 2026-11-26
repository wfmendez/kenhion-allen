import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/seo/json-ld';
import { Eyebrow } from '@/components/ui/eyebrow';
import { breadcrumbJsonLd } from '@/lib/structured-data';

export interface Crumb {
  name: string;
  path: string;
}

/** Migas de pan visibles y en JSON-LD. `trail` empieza en Inicio. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <nav aria-label="Migas de pan">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
          {trail.map((crumb, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-fg-muted">
                    {crumb.name}
                  </span>
                ) : (
                  <>
                    <Link href={crumb.path} className="hover:text-gold">
                      {crumb.name}
                    </Link>
                    <span aria-hidden>/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

/** Encabezado de páginas internas con migas de pan (visibles y en JSON-LD). */
export function PageHeader({
  title,
  eyebrow,
  description,
  crumbs,
}: {
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  crumbs: Crumb[];
}) {
  const trail = [{ name: 'Inicio', path: '/' }, ...crumbs];
  return (
    <div className="relative overflow-hidden border-b border-line bg-surface">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_175_55/0.12),transparent_60%)]"
      />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 sm:px-6 sm:py-16">
        <Breadcrumbs trail={trail} />
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="font-display text-[1.75rem] leading-[1.05] font-extrabold tracking-display uppercase sm:text-5xl">
          {title}
        </h1>
        {description ? <p className="max-w-2xl text-fg-muted">{description}</p> : null}
      </div>
    </div>
  );
}
