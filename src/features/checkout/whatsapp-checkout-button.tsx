'use client';

import { Icon } from '@/components/ui/icon';
import { useCart } from '@/features/cart/cart-context';
import { cn } from '@/lib/cn';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { buildWhatsAppMessage } from './build-whatsapp-message';

/**
 * Pedido directo por WhatsApp, sin formulario ni comprobante: alternativa discreta al checkout
 * completo. Va en texto normal (no en mayúsculas de botón) para que no se parta en dos líneas.
 */
export function WhatsAppCheckoutButton({ className }: { className?: string }) {
  const { lines, totals, collections } = useCart();

  return (
    <button
      type="button"
      disabled={lines.length === 0}
      onClick={() => {
        const message = buildWhatsAppMessage({ lines, totals, collections });
        window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
      }}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-left font-sans text-sm font-semibold text-fg-muted transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
    >
      <Icon name="whatsapp" size={18} className="shrink-0" />
      <span className="whitespace-nowrap">
        Pedido rápido por WhatsApp{' '}
        <span className="block text-xs font-normal text-fg-subtle">sin comprobante PDF</span>
      </span>
    </button>
  );
}
