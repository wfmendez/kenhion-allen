import Image from 'next/image';
import { ButtonLink } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/eyebrow';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { siteConfig } from '@/config/site';
import { homeCopy } from '@/data/copy';
import { heroImage } from '@/data/gallery';
import { PHOTO_QUALITY } from '@/lib/images';
import { shopPath } from '@/lib/routes';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgb(212_175_55/0.14),transparent_55%)]"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <Eyebrow>
            {siteConfig.location.city}, {siteConfig.location.country}
          </Eyebrow>
          <h1 className="text-gold-gradient font-script text-6xl leading-[1.1] sm:text-7xl lg:text-8xl">
            {siteConfig.slogan}
          </h1>
          <div className="flex max-w-lg flex-col gap-2">
            <p className="font-display text-sm font-bold tracking-label text-fg uppercase">
              {homeCopy.collectionTitle}
            </p>
            <p className="text-lg text-fg-muted">{homeCopy.collectionText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={shopPath} size="lg">
              Ver la tienda
            </ButtonLink>
            <ButtonLink href="/servicios" size="lg" variant="outline">
              Nuestros servicios
            </ButtonLink>
          </div>
          <p className="text-sm text-fg-subtle">
            <span className="text-gold">{WHOLESALE_PERCENT}% de descuento al mayor</span> comprando{' '}
            {WHOLESALE.minQty} piezas o más.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -inset-3 rounded-[1.25rem] border border-gold/30" aria-hidden />
          <div className="relative aspect-[3/4] overflow-hidden rounded-card">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/90 to-transparent" />
          </div>
          <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-card border border-gold/40 bg-ink/90 px-5 py-4 backdrop-blur sm:-left-8">
            <BrandEmblem className="h-10 w-8 text-gold" />
            <span className="font-display text-2xs font-bold tracking-label text-fg uppercase">
              Colección
              <br />
              <span className="text-gold">KA ELITE</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
