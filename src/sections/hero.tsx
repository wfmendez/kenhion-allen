import Image from 'next/image';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { siteConfig } from '@/config/site';
import { homeCopy } from '@/data/copy';
import { heroImage } from '@/data/gallery';
import { PHOTO_QUALITY } from '@/lib/images';
import { servicesPath, shopPath } from '@/lib/routes';

/**
 * Hero del inicio. Todo cabe en el primer pantallazo (alto de la ventana menos top bar y header).
 * En móvil la atleta va de fondo detrás del eslogan, con un velo negro de abajo arriba; desde lg
 * pasa a la columna derecha con el marco dorado desplazado y la ficha flotante. Es la misma
 * <Image> en los dos casos (solo cambia su contenedor), así que se descarga una sola vez.
 */
export function Hero() {
  return (
    <section className="grain relative flex min-h-[calc(100svh-5.75rem)] flex-col justify-end overflow-hidden lg:min-h-[calc(100svh-6.5rem)] lg:justify-center">
      <div aria-hidden className="absolute inset-0 glow-gold [--glow-at:ellipse_at_left]" />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-28 pb-10 sm:px-6 lg:relative lg:grid-cols-2 lg:py-12">
        <div className="relative z-10 flex flex-col items-start gap-5 lg:gap-6">
          <Eyebrow>{homeCopy.collectionTitle}</Eyebrow>
          <h1 className="text-gold-gradient font-script text-[length:clamp(2.6rem,13vw,4.5rem)] leading-[1.1] lg:text-7xl xl:text-8xl">
            {siteConfig.slogan}
          </h1>
          <p className="line-clamp-3 max-w-lg text-base text-fg sm:line-clamp-none lg:text-lg lg:text-fg-muted">
            {homeCopy.collectionText}
          </p>
          <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:items-start">
            <ButtonLink href={shopPath} size="lg" className="w-full sm:w-auto">
              Ver la tienda
            </ButtonLink>
            <Link
              href={servicesPath}
              className="inline-flex min-h-11 items-center font-display text-sm font-bold tracking-button text-gold uppercase underline-offset-4 hover:underline lg:hidden"
            >
              Nuestros servicios
            </Link>
            <ButtonLink href={servicesPath} size="lg" variant="outline" className="max-lg:hidden">
              Nuestros servicios
            </ButtonLink>
          </div>
        </div>

        {/* En móvil, fondo de toda la sección; desde lg, columna con marco. */}
        <div className="absolute inset-0 lg:relative lg:inset-auto">
          <div
            aria-hidden
            className="absolute -inset-3 rounded-frame border border-gold/30 max-lg:hidden"
          />
          <div className="absolute inset-0 overflow-hidden lg:relative lg:inset-auto lg:h-[min(72svh,680px)] lg:rounded-card">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover object-top"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink from-25% via-ink/80 via-55% to-ink/10 lg:top-auto lg:h-1/3 lg:from-ink/90 lg:from-0% lg:via-transparent lg:to-transparent"
            />
          </div>
          <div className="absolute -bottom-5 -left-8 flex items-center gap-3 rounded-card border border-gold/40 bg-ink/90 px-5 py-4 backdrop-blur max-lg:hidden">
            <BrandEmblem className="h-10 w-8 text-gold" />
            <span className="font-display text-2xs font-bold tracking-label text-fg uppercase">
              Hecho en
              <br />
              <span className="text-gold">{siteConfig.location.city}</span>
            </span>
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 rule-gold" />
    </section>
  );
}
