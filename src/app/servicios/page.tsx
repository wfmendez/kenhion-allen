import type { Metadata } from 'next';
import { services } from '@/data/services';
import { servicesPath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { PageHeader } from '@/sections/page-header';
import { ServicesGrid } from '@/sections/services-grid';
import { WholesaleBanner } from '@/sections/wholesale-banner';

export const metadata: Metadata = pageMetadata({
  path: '/servicios',
  title: 'Servicios',
  description: 'Asesoría de moda, Print On Demand y prendas personalizadas a tu medida.',
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Más que una tienda"
        title="Nuestros servicios"
        description="Te acompañamos a construir tu estilo."
        crumbs={[{ name: 'Servicios', path: servicesPath }]}
      />
      <div className="flex flex-col gap-[clamp(4rem,7vw,6.5rem)] section-y">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <ServicesGrid services={services} />
        </div>
        <WholesaleBanner />
      </div>
    </>
  );
}
