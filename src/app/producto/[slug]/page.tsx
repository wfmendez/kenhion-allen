import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/json-ld';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Icon } from '@/components/ui/icon';
import { Price } from '@/components/ui/price';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAYMENT_METHODS, WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { shippingSummary } from '@/data/shipping';
import { ProductGrid } from '@/features/product/product-card';
import { ProductPurchase } from '@/features/product/product-purchase';
import { productOgImage } from '@/features/seo/og-image';
import { SizeGuideButton } from '@/features/size-guide/size-guide-button';
import {
  getCollectionBySlug,
  getCollections,
  getProductBySlug,
  getProducts,
  getProductsByCollection,
} from '@/lib/repositories/product-repository';
import { formatList } from '@/lib/format-list';
import { collectionPath, homePath, productPath, shopPath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { productJsonLd } from '@/lib/structured-data';
import { Breadcrumbs } from '@/sections/page-header';

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  // Imagen 1200x630 de la ficha (la foto vertical pesaba hasta 564 KB y se recortaba).
  return pageMetadata({
    path: productPath(product.slug),
    title: product.name,
    description: product.description,
    image: productOgImage(product, await getCollectionBySlug(product.collection)),
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [collection, collections, siblings] = await Promise.all([
    getCollectionBySlug(product.collection),
    getCollections(),
    getProductsByCollection(product.collection),
  ]);
  const related = siblings.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      {/* Sin banda de cabecera: el nombre va junto al precio y la foto sube al primer pantallazo. */}
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6">
        <Breadcrumbs
          trail={[
            { name: 'Inicio', path: homePath },
            { name: 'Tienda', path: shopPath },
            ...(collection
              ? [{ name: collection.name, path: collectionPath(collection.slug) }]
              : []),
            { name: product.name, path: productPath(product.slug) },
          ]}
        />
      </div>

      <ProductPurchase
        product={product}
        collection={collection}
        info={
          <div className="flex flex-col gap-3">
            <Eyebrow rule="none">
              {collection?.name} · {product.gender}
            </Eyebrow>
            <h1 className="font-display text-[1.6rem] leading-[1.05] font-extrabold tracking-display uppercase lg:text-4xl">
              {product.name}
            </h1>
            <Price
              cents={product.priceCents}
              compareAtCents={product.compareAtPriceCents}
              size="lg"
            />
            <p className="leading-relaxed text-fg-muted">{product.description}</p>
          </div>
        }
        sizeGuide={<SizeGuideButton />}
        footer={
          <ul className="flex flex-col gap-3 border-t border-line pt-6 text-sm text-fg-muted">
            <li className="flex gap-3">
              <Icon name="check" size={18} className="shrink-0 text-gold" />
              {WHOLESALE_PERCENT}% de descuento al mayor comprando {WHOLESALE.minQty} piezas o más
              (combinables).
              {product.wholesaleUnits > 1
                ? ` Este producto cuenta como ${product.wholesaleUnits} piezas.`
                : null}
            </li>
            <li className="flex gap-3">
              <Icon name="truck" size={18} className="shrink-0 text-gold" />
              {shippingSummary}
            </li>
            <li className="flex gap-3">
              <Icon name="check" size={18} className="shrink-0 text-gold" />
              Pagos: {formatList(PAYMENT_METHODS)}
            </li>
          </ul>
        }
      />

      {related.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 section-pb sm:px-6">
          <SectionHeading
            eyebrow={collection?.name}
            title="También te puede gustar"
            className="mb-10"
          />
          <ProductGrid products={related} collections={collections} />
        </section>
      ) : null}
    </>
  );
}
