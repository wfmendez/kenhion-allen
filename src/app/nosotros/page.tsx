import type { Metadata } from 'next';
import Image from 'next/image';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { ButtonLink } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { aboutCopy } from '@/data/copy';
import { aboutImage } from '@/data/gallery';
import { PHOTO_QUALITY } from '@/lib/images';
import { aboutPath, shopPath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = pageMetadata({
  path: '/nosotros',
  title: 'Sobre nosotros',
  description: `${siteConfig.name}: moda elegante y ropa deportiva de compresión KA ELITE hecha en ${siteConfig.location.city}, ${siteConfig.location.country}. Envíos a toda Venezuela.`,
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Sobre nosotros"
        title={`Moda elegante en ${siteConfig.location.city}`}
        crumbs={[{ name: 'Nosotros', path: aboutPath }]}
      />
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 section-y sm:px-6">
        {/* Texto arriba (no centrado frente a la foto alta): entra en el primer pantallazo. */}
        <div className="grid items-start gap-10 lg:grid-cols-[2fr_3fr] lg:gap-12">
          {/* En móvil el texto va primero; desde lg la foto queda a la izquierda. */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-gold/30 max-lg:order-last lg:aspect-[4/5]">
            <Image
              src={aboutImage.src}
              alt={aboutImage.alt}
              fill
              sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover object-[center_40%]"
            />
            <BrandEmblem
              weight="official"
              className="absolute right-4 bottom-4 h-12 w-10 text-gold drop-shadow-[0_2px_6px_rgb(0_0_0/0.6)]"
            />
          </div>
          <div className="flex flex-col gap-6 lg:pt-6">
            <p className="text-lg leading-relaxed text-fg-muted">{aboutCopy.description}</p>
            <p className="text-gold-gradient self-start font-script text-5xl">
              {siteConfig.slogan}
            </p>
            <ButtonLink href={shopPath} className="self-start">
              Conocer la colección
            </ButtonLink>
          </div>
        </div>

        <ul className="grid gap-5 md:grid-cols-3">
          {aboutCopy.values.map((value, i) => (
            <li key={value.id} className="flex flex-col gap-3 card p-6">
              <span
                aria-hidden
                className="text-gold-gradient self-start font-display text-3xl font-extrabold"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h2 className="font-display text-base font-bold">{value.title}</h2>
              <p className="text-sm leading-relaxed text-fg-muted">{value.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
