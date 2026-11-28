import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/button';
import { gallery } from '@/data/gallery';
import { siteConfig } from '@/config/site';
import { GalleryGrid } from '@/features/gallery/gallery-grid';
import { getCollections } from '@/lib/repositories/product-repository';
import { collectionPath, galleryPath, shopPath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = pageMetadata({
  path: '/galeria',
  title: 'Galería',
  description: `Fotogalería oficial de ${siteConfig.name}: la colección KA ELITE de ropa deportiva de compresión, puesta a prueba por atletas.`,
});

export default async function GalleryPage() {
  const [collection] = await getCollections();
  return (
    <>
      <PageHeader
        eyebrow="Fotogalería oficial"
        title="Galería"
        description="Toca o haz clic en una imagen para verla en detalle."
        crumbs={[{ name: 'Galería', path: galleryPath }]}
      />
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 section-y sm:px-6">
        <GalleryGrid images={gallery} />
        <ButtonLink href={collection ? collectionPath(collection.slug) : shopPath} size="lg">
          {collection ? `Comprar la colección ${collection.name}` : 'Ver la tienda'}
        </ButtonLink>
      </div>
    </>
  );
}
