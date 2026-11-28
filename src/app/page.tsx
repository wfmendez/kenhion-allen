import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { JsonLd } from '@/components/seo/json-ld';
import { SectionHeading } from '@/components/ui/section-heading';
import { siteConfig } from '@/config/site';
import { homeGallery } from '@/data/gallery';
import { services } from '@/data/services';
import { ProductGrid } from '@/features/product/product-card';
import { PHOTO_QUALITY } from '@/lib/images';
import { getCollections, getProducts } from '@/lib/repositories/product-repository';
import { galleryPath, productPath, shopPath } from '@/lib/routes';
import { homeDescription, pageMetadata } from '@/lib/seo/metadata';
import { homeJsonLd } from '@/lib/structured-data';
import { Hero } from '@/sections/hero';
import { ServicesGrid } from '@/sections/services-grid';
import { TrustStrip } from '@/sections/trust-strip';
import { WholesaleBanner } from '@/sections/wholesale-banner';

const homeTitle = `${siteConfig.name} | ${siteConfig.slogan}`;

// La home no tenía canonical. Se declara aquí y no en el layout (lo heredarían la 404 y el carrito).
export const metadata: Metadata = pageMetadata({
  path: '/',
  title: { absolute: homeTitle },
  ogTitle: homeTitle,
  description: homeDescription,
});

/** Enlace de cabecera de sección: display dorado con chevron, alineado a la derecha del título. */
function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1.5 font-display text-2xs font-bold tracking-label text-gold uppercase"
    >
      {children}
      <Icon
        name="chevronRight"
        size={16}
        className="transition-transform duration-200 ease-lux motion-safe:group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export default async function HomePage() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const collection = collections[0];
  // Fotos de acción que ya pertenecen a una prenda: en la galería del inicio enlazan a su ficha.
  const productByImage = new Map(
    products.flatMap((p) => p.lifestyleImages.map((i) => [i.src, p] as const)),
  );

  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <Hero />
      <TrustStrip />

      <div className="mx-auto flex max-w-7xl flex-col gap-[clamp(4rem,7vw,6.5rem)] px-4 section-y sm:px-6">
        <section className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              align="left"
              eyebrow="Colección oficial"
              title={collection?.name ?? 'Tienda online'}
              description={collection?.description}
            />
            <SectionLink href={shopPath}>Ver toda la colección</SectionLink>
          </div>
          <ProductGrid products={products} collections={collections} />
        </section>

        <section className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              align="left"
              eyebrow="En acción"
              title="Hecha para entrenar"
              description="La colección puesta a prueba por atletas."
            />
            <SectionLink href={galleryPath}>Ver la galería</SectionLink>
          </div>
          {/* En móvil, carrusel con su propio scroll (no desborda la página); desde sm, rejilla. */}
          <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
            {homeGallery.map((image) => {
              const product = productByImage.get(image.src);
              const photo = (
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1280px) 300px, (min-width: 640px) 25vw, 46vw"
                  quality={PHOTO_QUALITY}
                  className="object-cover transition-transform duration-700 ease-lux motion-safe:group-hover:scale-[1.03]"
                />
              );
              return (
                <li key={image.src} className="w-[46%] shrink-0 snap-start sm:w-auto">
                  {product ? (
                    <Link
                      href={productPath(product.slug)}
                      className="group relative block aspect-[9/16] overflow-hidden rounded-card border border-line"
                    >
                      {photo}
                      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-3 pt-12 sm:px-4 sm:pb-4">
                        <span className="font-display text-2xs font-bold tracking-[0.1em] text-balance text-fg uppercase sm:tracking-label">
                          Ver {product.name}
                        </span>
                        <Icon name="chevronRight" size={16} className="shrink-0 text-gold" />
                      </span>
                    </Link>
                  ) : (
                    <div className="relative aspect-[9/16] overflow-hidden rounded-card border border-line">
                      {photo}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <WholesaleBanner />

      <section className="mx-auto max-w-7xl px-4 section-y sm:px-6">
        <SectionHeading
          eyebrow="Kenhion Allen"
          title="Nuestros servicios"
          description="Más que una tienda: te acompañamos a construir tu estilo."
          className="mb-12"
        />
        <ServicesGrid services={services} />
      </section>
    </>
  );
}
