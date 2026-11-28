import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { contactPath } from '@/lib/routes';
import { ContactDetails } from '@/sections/contact-details';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = {
  title: 'Contacto',
  description: `Escríbenos por WhatsApp al ${siteConfig.contact.whatsappDisplay}. ${siteConfig.location.city}, ${siteConfig.location.country}.`,
  alternates: { canonical: '/contacto' },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Ubicación y contacto"
        title="Hablemos"
        crumbs={[{ name: 'Contacto', path: contactPath }]}
      />
      <div className="mx-auto max-w-7xl px-4 section-y sm:px-6">
        <ContactDetails />
      </div>
    </>
  );
}
