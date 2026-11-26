import { ButtonLink } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { shopPath } from '@/lib/routes';

export function WholesaleBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-card bg-red px-6 py-12 text-on-accent on-red sm:px-12">
        <BrandEmblem
          weight="official"
          aria-hidden
          className="absolute -top-8 -right-6 h-56 w-48 text-gold-light opacity-20"
        />
        <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <Eyebrow tone="on-accent" rule="none">
              Compras al mayor
            </Eyebrow>
            <p className="font-display text-3xl font-extrabold sm:text-4xl">
              {WHOLESALE_PERCENT}% OFF desde {WHOLESALE.minQty} piezas
            </p>
            <p className="max-w-xl text-on-accent">
              Combina prendas, colores y tallas: el descuento se aplica solo en tu cesta al llegar a{' '}
              {WHOLESALE.minQty} piezas.
            </p>
          </div>
          <ButtonLink href={shopPath} size="lg" variant="dark">
            Armar mi pedido al mayor
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
