import type { Metadata } from 'next';
import { CartPageContent } from '@/features/cart/cart-page-content';
import { CheckoutSteps } from '@/features/checkout/checkout-steps';
import { cartPath } from '@/lib/routes';
import { PageHeader } from '@/sections/page-header';

export const metadata: Metadata = {
  title: 'Cesta de compras',
  robots: { index: false },
};

export default function CartPage() {
  return (
    <>
      <PageHeader title="Cesta de compras" crumbs={[{ name: 'Cesta', path: cartPath }]} compact>
        <CheckoutSteps current={1} />
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <CartPageContent />
      </div>
    </>
  );
}
