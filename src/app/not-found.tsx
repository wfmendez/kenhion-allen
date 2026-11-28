import type { Metadata } from 'next';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { ButtonLink } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { homePath, shopPath } from '@/lib/routes';

/** Título propio (WCAG 2.4.2): con la plantilla queda "Página no encontrada | Kenhion Allen". */
export const metadata: Metadata = { title: 'Página no encontrada' };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center">
      <BrandEmblem weight="official" className="h-24 w-20 text-gold" />
      <Eyebrow align="center">Error 404</Eyebrow>
      <h1 className="font-display text-3xl font-extrabold">Esta página no existe</h1>
      <p className="text-fg-muted">
        Puede que el enlace esté roto o que la prenda ya no esté disponible.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href={homePath}>Ir al inicio</ButtonLink>
        <ButtonLink href={shopPath} variant="outline">
          Ver la tienda
        </ButtonLink>
      </div>
    </div>
  );
}
