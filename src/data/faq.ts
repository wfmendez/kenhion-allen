import { PAYMENT_METHODS, WHOLESALE, WHOLESALE_PERCENT } from '@/config/business';
import { siteConfig } from '@/config/site';
import { formatList } from '@/lib/format-list';
import { products } from './products';
import { shippingCarriersText } from './shipping';

export interface FaqItem {
  question: string;
  answer: string;
}

// Productos que suman más de una pieza al mayor (hoy, el conjunto biker + top).
const multiPieceNote = products
  .filter((p) => p.wholesaleUnits > 1)
  .map((p) => ` Cada ${p.name.toLowerCase()} cuenta como ${p.wholesaleUnits} piezas.`)
  .join('');

export const faq: FaqItem[] = [
  {
    question: '¿Realizan envíos a toda Venezuela desde Maracay?',
    answer: `Sí, realizamos envíos nacionales seguros a través de las agencias de encomienda ${shippingCarriersText} hacia cualquier estado de Venezuela. En la ciudad de Maracay contamos con entregas personales y servicio de delivery.`,
  },
  {
    question: `¿Cómo funciona el descuento al mayor (${WHOLESALE_PERCENT}% OFF)?`,
    answer: `Al acumular ${WHOLESALE.minQty} o más piezas en tu cesta de compras (pueden ser de la misma referencia o combinadas), el sistema calcula automáticamente un ${WHOLESALE_PERCENT}% de descuento al mayor en el subtotal de tu pedido.${multiPieceNote}`,
  },
  {
    question: '¿Cuáles son los métodos de pago aceptados?',
    // Sale de PAYMENT_METHODS: si el cliente cambia los métodos, la FAQ y su JSON-LD lo siguen.
    // Los bancos concretos se añadirán cuando el cliente los confirme (datos de pago pendientes).
    answer: `Aceptamos ${formatList(PAYMENT_METHODS)}. Los datos para pagar se confirman por WhatsApp al cerrar tu pedido.`,
  },
  {
    question: '¿Cómo solicito una prenda personalizada o asesoría de moda?',
    answer: `Puedes agendar tu servicio directamente a través de nuestro WhatsApp oficial ${siteConfig.contact.whatsappDisplay}. Nuestro equipo de diseño te orientará con ideas, tallaje y combinaciones exclusivas.`,
  },
];
