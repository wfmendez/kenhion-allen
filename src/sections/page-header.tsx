import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/seo/json-ld';
import { Eyebrow } from '@/components/ui/eyebrow';
import { cn } from '@/lib/cn';
import { PHOTO_QUALITY } from '@/lib/images';
import { homePath } from '@/lib/routes';
import { breadcrumbJsonLd } from '@/lib/structured-data';

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Migas de pan visibles y en JSON-LD. `trail` empieza en Inicio. En móvil se reducen a un
 * enlace "← penúltimo" (la lista completa ocupa dos líneas y empuja el contenido).
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const parent = trail.length > 1 ? trail[trail.length - 2] : undefined;
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <nav aria-label="Migas de pan" className="text-xs text-fg-subtle">
        {parent ? (
          <Link
            href={parent.path}
            className="inline-flex min-h-6 items-center gap-1.5 hover:text-gold sm:hidden"
          >
            <span aria-hidden>←</span> {parent.name}
          </Link>
        ) : null}
        <ol className={cn('flex-wrap items-center gap-2', parent ? 'hidden sm:flex' : 'flex')}>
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

/**
 * Encabezado de páginas internas con migas de pan (visibles y en JSON-LD). Con `image`, pasa a
 * cabecera de campaña: foto de acción decorativa con velos de negro para que el texto quede
 * siempre sobre un fondo casi sólido.
 */
export function PageHeader({
  title,
  eyebrow,
  description,
  crumbs,
  image,
  tagline,
  compact = false,
  children,
}: {
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  crumbs: Crumb[];
  /** Foto de campaña (decorativa: el alt no se usa). */
  image?: { src: string; alt: string };
  /** Línea en script bajo la descripción (solo para el eslogan). */
  tagline?: string;
  /**
   * Cabecera baja para el flujo de compra (cesta, checkout, confirmación): menos aire, H1 menor
   * y sin descripción en móvil, para que lo esencial quede en el primer pantallazo.
   */
  compact?: boolean;
  /** Contenido bajo el título (p. ej. el indicador de pasos de la compra). */
  children?: ReactNode;
}) {
  const trail = [{ name: 'Inicio', path: homePath }, ...crumbs];
  return (
    <div
      className={cn(
        'grain relative overflow-hidden bg-surface',
        image && 'flex min-h-[20rem] items-end bg-ink lg:min-h-[28rem]',
      )}
    >
      {image ? (
        <>
          <Image
            src={image.src}
            alt=""
            fill
            preload
            sizes="100vw"
            quality={PHOTO_QUALITY}
            className="object-cover object-[center_30%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10 max-sm:via-ink/85 max-sm:to-ink/55"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink to-transparent to-45%"
          />
        </>
      ) : (
        <div aria-hidden className="absolute inset-0 glow-gold" />
      )}
      <div
        className={cn(
          'relative mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6',
          compact ? 'gap-3 py-6 sm:py-8' : 'gap-4 py-12 sm:py-16',
        )}
      >
        <Breadcrumbs trail={trail} />
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1
          className={cn(
            'font-display leading-[1.05] font-extrabold tracking-display uppercase',
            compact ? 'text-2xl sm:text-3xl' : 'text-[1.75rem] sm:text-5xl',
          )}
        >
          {title}
        </h1>
        {description ? (
          <p className={cn('max-w-2xl text-fg-muted', compact && 'max-sm:hidden')}>{description}</p>
        ) : null}
        {tagline ? (
          <p className="text-gold-gradient self-start font-script text-3xl sm:text-4xl">
            {tagline}
          </p>
        ) : null}
        {children ? <div className={compact ? 'mt-1' : 'mt-2'}>{children}</div> : null}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 rule-gold" />
    </div>
  );
}
