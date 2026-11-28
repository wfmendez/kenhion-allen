import type { Metadata } from 'next';
import { CheckoutSteps } from '@/features/checkout/checkout-steps';
import { OrderConfirmation } from '@/features/checkout/order-confirmation';
import { confirmationPath } from '@/lib/routes';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = {
  title: 'Pedido registrado',
  robots: { index: false, follow: false },
};

export default function ConfirmationPage() {
  return (
    <>
      <PageHeader
        title="Pedido registrado"
        crumbs={[{ name: 'Confirmación', path: confirmationPath }]}
        compact
      >
        <CheckoutSteps current={3} />
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 pt-8 section-pb sm:px-6 sm:pt-10">
        <OrderConfirmation />
      </div>
    </>
  );
}
