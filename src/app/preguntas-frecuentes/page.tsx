import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/json-ld';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { siteConfig } from '@/config/site';
import { faq } from '@/data/faq';
import { FaqList } from '@/features/faq/faq-list';
import { contactPath, faqPath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { faqJsonLd } from '@/lib/structured-data';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = pageMetadata({
  path: '/preguntas-frecuentes',
  title: 'Preguntas frecuentes',
  description: 'Envíos en Venezuela, compras al mayor, métodos de pago y atención personalizada.',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />
      <PageHeader
        eyebrow="Resolvemos tus dudas"
        title="Preguntas frecuentes"
        crumbs={[{ name: 'Preguntas frecuentes', path: faqPath }]}
      />
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 section-y sm:px-6">
        <FaqList items={faq} />
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-fg-muted">¿No encontraste tu respuesta?</p>
          <ButtonLink
            href={buildWhatsAppUrl(`Hola ${siteConfig.name}, tengo una pregunta.`)}
            external
            variant="whatsapp"
            size="lg"
          >
            <Icon name="whatsapp" size={18} /> Preguntar por WhatsApp
          </ButtonLink>
          <Link
            href={contactPath}
            className="inline-flex min-h-11 items-center text-sm text-fg-muted underline underline-offset-4 hover:text-gold"
          >
            Ver otras formas de contacto
          </Link>
        </div>
      </div>
    </>
  );
}
