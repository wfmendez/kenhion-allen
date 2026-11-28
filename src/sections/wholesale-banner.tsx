import { ButtonLink } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { shopPath } from '@/lib/routes';

/**
 * Banner de mayoreo: rojo de marca con profundidad (degradado radial de red a red-deep), filete
 * dorado interior y el emblema entero en marca de agua. `bg-red` queda debajo del degradado como
 * color de fondo calculable para axe (blanco sobre red 4.78:1 y sobre red-deep 6.39:1).
 */
export function WholesaleBanner() {
  return (
    // w-full: dentro de un contenedor flex-col, mx-auto sin ancho encogería la banda a su contenido.
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <div className="relative isolate overflow-hidden rounded-card bg-red bg-[radial-gradient(120%_140%_at_0%_0%,var(--color-red)_0%,var(--color-red-deep)_100%)] px-6 py-12 text-on-accent ring-1 ring-gold/30 on-red ring-inset sm:px-12">
        <BrandEmblem
          weight="official"
          aria-hidden
          className="absolute top-1/2 right-8 -z-10 aspect-[100/120] h-[140%] w-auto -translate-y-1/2 text-ink opacity-[0.14] max-sm:-right-16 max-sm:opacity-10"
        />
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="on-accent" rule="none">
              Compras al mayor
            </Eyebrow>
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-display">
              <span className="text-6xl leading-none font-extrabold sm:text-7xl">
                {WHOLESALE_PERCENT}%
              </span>
              <span className="text-lg font-bold tracking-[0.12em] text-balance uppercase">
                OFF desde {WHOLESALE.minQty} piezas
              </span>
            </p>
            <p className="max-w-xl text-on-accent">
              Combina prendas, colores y tallas: el descuento se aplica solo en tu cesta al llegar a{' '}
              {WHOLESALE.minQty} piezas.
            </p>
          </div>
          <ButtonLink href={shopPath} size="lg" variant="dark" className="shrink-0">
            Armar mi pedido al mayor
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
