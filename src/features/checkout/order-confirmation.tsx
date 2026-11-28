'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BrandEmblem } from '@/components/layout/brand-emblem';
import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { siteConfig } from '@/config/site';
import { useCart } from '@/features/cart/cart-context';
import { CartTotalsList } from '@/features/cart/cart-summary';
import { downloadInvoice, prepareInvoice } from '@/features/invoice/generate-invoice';
import { cn } from '@/lib/cn';
import { formatUnits } from '@/lib/format-list';
import { formatUSD } from '@/lib/money';
import { shopPath } from '@/lib/routes';
import type { Order } from '@/lib/schemas/order';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { buildOrderWhatsAppMessage } from './build-whatsapp-message';
import { quantitiesAfterOrder } from './order-items';
import { getLastOrderSnapshot, markOrderDeducted, wasOrderDeducted } from './order-storage';

const noopSubscribe = () => () => {};
const serverSnapshot = () => undefined;

export function OrderConfirmation() {
  // undefined = todavía hidratando; null = no hay pedido en esta pestaña.
  const order = useSyncExternalStore<Order | null | undefined>(
    noopSubscribe,
    getLastOrderSnapshot,
    serverSnapshot,
  );

  if (order === undefined) {
    return <p className="py-20 text-center text-fg-muted">Cargando tu pedido…</p>;
  }

  if (order === null) {
    return (
      <EmptyState
        icon="alert"
        title="No encontramos un pedido reciente"
        action={<ButtonLink href={shopPath}>Ir a la tienda</ButtonLink>}
      >
        Por privacidad, el pedido solo se conserva en la pestaña donde lo confirmaste. Si ya lo
        enviaste por WhatsApp, no necesitas hacer nada más.
      </EmptyState>
    );
  }

  return <ConfirmedOrder order={order} />;
}

/** Número del paso o, si ya se hizo, un check en verde. */
function StepMarker({ step, done }: { step: number; done: boolean }) {
  return (
    <span
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-full font-display text-xs font-bold',
        done ? 'bg-success text-ink' : 'border border-gold/50 text-gold',
      )}
    >
      {done ? <Icon name="check" size={16} label="Hecho" /> : step}
    </span>
  );
}

function StepText({ step, done, children }: { step: number; done: boolean; children: string }) {
  return (
    <span className="flex items-start gap-3 text-sm">
      <StepMarker step={step} done={done} />
      <span className={done ? 'pt-1 text-fg-muted line-through' : 'pt-1'}>{children}</span>
    </span>
  );
}

/** Pasos con acción: el botón va dentro de su paso (en móvil, debajo y a todo el ancho). */
const actionRow =
  'flex flex-col gap-3 rounded-control border border-line p-4 sm:flex-row sm:items-center sm:justify-between';
const actionButton = 'shrink-0 whitespace-nowrap max-sm:w-full max-sm:px-5';

function ConfirmedOrder({ order }: { order: Order }) {
  const { lines, setQty } = useCart();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [sent, setSent] = useState(false);
  // Marca en memoria por si no hay sessionStorage (ver wasOrderDeducted).
  const deducted = useRef(false);

  useEffect(() => {
    // El PDF se prepara cuando el navegador queda libre, antes de que el cliente lo pida.
    const prepare = () => void prepareInvoice(order).catch(() => {});
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prepare, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prepare, 1000);
    return () => clearTimeout(id);
  }, [order]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadInvoice(order);
      setDownloaded(true);
    } catch {
      toast('No se pudo generar el PDF. Intenta de nuevo.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsApp = () => {
    window.open(
      buildWhatsAppUrl(buildOrderWhatsAppMessage(order)),
      '_blank',
      'noopener,noreferrer',
    );
    // El pedido ya salió: se quitan de la cesta solo sus prendas (si el cliente añadió otras
    // después de confirmar, se conservan). Solo la primera vez: reenviar el pedido no vuelve a
    // restar. El comprobante sigue disponible en esta página.
    if (!deducted.current && !wasOrderDeducted(order.number)) {
      for (const { lineId, qty } of quantitiesAfterOrder(lines, order.items)) setQty(lineId, qty);
      markOrderDeducted(order.number);
    }
    deducted.current = true;
    setSent(true);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section className="flex flex-col gap-8 rounded-card border border-gold/40 bg-surface p-5 sm:p-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <BrandEmblem className="h-16 w-14 text-gold" />
          <p className="mt-1 font-display text-2xs font-bold tracking-label text-fg-muted uppercase">
            Tu número de pedido
          </p>
          <p className="font-display text-3xl font-extrabold">{order.number}</p>
          <p className="text-fg-muted">
            ¡Gracias, {order.customer.name.split(' ')[0]}! Completa estos pasos para confirmar tu
            compra.
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          <li className={actionRow}>
            <StepText step={1} done={downloaded}>
              Descarga tu comprobante en PDF.
            </StepText>
            <Button
              variant="outline"
              onClick={handleDownload}
              disabled={downloading}
              className={actionButton}
            >
              <Icon name="download" size={18} />
              {downloading ? 'Generando…' : 'Descargar comprobante'}
            </Button>
          </li>
          <li className={actionRow}>
            <StepText step={2} done={sent}>
              Envía el pedido por WhatsApp.
            </StepText>
            <Button variant="whatsapp" onClick={handleWhatsApp} className={actionButton}>
              <Icon name="whatsapp" size={18} /> Enviar por WhatsApp
            </Button>
          </li>
          <li className="px-4">
            <StepText step={3} done={false}>
              Adjunta el PDF en el chat (WhatsApp no permite adjuntarlo automáticamente).
            </StepText>
          </li>
          <li className="px-4">
            <StepText step={4} done={false}>
              Te confirmamos disponibilidad, datos de pago y envío.
            </StepText>
          </li>
        </ol>

        {sent ? (
          <p
            role="status"
            className="rounded-card border border-success/40 bg-success/10 p-4 text-sm text-success"
          >
            Abrimos WhatsApp con tu pedido. Si no se abrió, escríbenos al{' '}
            {siteConfig.contact.whatsappDisplay} indicando la orden {order.number}.
          </p>
        ) : null}

        <p className="text-center text-xs text-fg-subtle">
          Comprobante de pedido, no válido como factura fiscal.
        </p>
      </section>

      <aside className="flex h-fit flex-col gap-4 card p-6 text-sm">
        <h2 className="panel-title">Resumen</h2>
        <ul className="flex flex-col divide-y divide-line">
          {order.items.map((item) => (
            <li
              key={`${item.productId}-${item.colorName}-${item.size}`}
              className="flex justify-between gap-3 py-2.5"
            >
              <span>
                {item.name}
                <span className="block text-xs text-fg-subtle">
                  {item.colorName} · Talla {item.size} · {formatUnits(item.qty)}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{formatUSD(item.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <CartTotalsList totals={order.totals} />
        <dl className="flex flex-col gap-1 border-t border-line pt-3 text-xs text-fg-muted">
          <div>
            <dt className="inline text-fg-subtle">Envío: </dt>
            <dd className="inline">
              {order.customer.shippingAgency} · {order.customer.city}, {order.customer.state}
            </dd>
          </div>
          <div>
            <dt className="inline text-fg-subtle">Pago: </dt>
            <dd className="inline">{order.customer.paymentMethod}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
