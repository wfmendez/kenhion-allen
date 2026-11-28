'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useToast } from '@/components/ui/toast';
import { WHOLESALE_PERCENT, type Size } from '@/config/business';
import { formatUnits } from '@/lib/format-list';
import { getProductColor, type Collection, type Product } from '@/lib/schemas/product';
import { dispatchCart, getCartSnapshot, getServerCartSnapshot, subscribeCart } from './cart-store';
import {
  calculateTotals,
  resolveCartLines,
  type CartTotals,
  type ResolvedCartLine,
} from './pricing';

export interface AddItemOptions {
  /**
   * Abre la cesta tras añadir. Con un <dialog> modal abierto, el toast queda debajo e inerte
   * (no se ve ni se anuncia): en su lugar el mensaje se lee dentro de la cesta (`announcement`).
   */
  openCart?: boolean;
}

/** Aviso para lectores de pantalla dentro de la cesta. `id` distingue avisos con el mismo texto. */
export interface CartAnnouncement {
  id: number;
  text: string;
}

interface CartContextValue {
  /** Catálogo disponible en el cliente (lo inyecta el layout). */
  products: Product[];
  collections: Collection[];
  /**
   * false en el servidor y durante la hidratación: la cesta real (localStorage) todavía no se
   * ha leído. Mientras tanto no se debe mostrar "Tu cesta está vacía".
   */
  hydrated: boolean;
  lines: ResolvedCartLine[];
  totals: CartTotals;
  addItem: (
    product: Product,
    color: string,
    size: Size,
    qty?: number,
    options?: AddItemOptions,
  ) => void;
  setQty: (lineId: string, qty: number) => void;
  changeSize: (lineId: string, size: Size) => void;
  removeItem: (lineId: string) => void;
  clear: () => void;
  isDrawerOpen: boolean;
  /** Último aviso de "añadido" para anunciar dentro de la cesta, o null. */
  announcement: CartAnnouncement | null;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const noopSubscribe = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;

export function CartProvider({
  products,
  collections,
  children,
}: {
  products: Product[];
  collections: Collection[];
  children: ReactNode;
}) {
  const { toast } = useToast();
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<CartAnnouncement | null>(null);
  const announcementId = useRef(0);
  const state = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, clientHydrated, serverHydrated);

  const lines = useMemo(() => resolveCartLines(state.lines, products), [state.lines, products]);
  const totals = useMemo(() => calculateTotals(lines), [lines]);

  const addItem = useCallback(
    (product: Product, color: string, size: Size, qty = 1, options: AddItemOptions = {}) => {
      const wasWholesale = calculateTotals(
        resolveCartLines(getCartSnapshot().lines, products),
      ).isWholesale;
      dispatchCart({ type: 'add', productId: product.id, color, size, qty });
      const nowWholesale = calculateTotals(
        resolveCartLines(getCartSnapshot().lines, products),
      ).isWholesale;
      const added = `Añadido: ${product.name} · ${getProductColor(product, color).name} · Talla ${size}${qty > 1 ? ` · ${formatUnits(qty)}` : ''}`;
      const wholesale =
        !wasWholesale && nowWholesale
          ? `¡Precio al mayor activado! ${WHOLESALE_PERCENT}% de descuento aplicado`
          : null;
      if (options.openCart) {
        announcementId.current += 1;
        setAnnouncement({
          id: announcementId.current,
          text: wholesale ? `${added}. ${wholesale}` : added,
        });
        setDrawerOpen(true);
      } else {
        toast(wholesale ?? added, 'success');
      }
    },
    [products, toast],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      products,
      collections,
      hydrated,
      lines,
      totals,
      addItem,
      setQty: (lineId, qty) => dispatchCart({ type: 'setQty', lineId, qty }),
      changeSize: (lineId, size) => dispatchCart({ type: 'changeSize', lineId, size }),
      removeItem: (lineId) => dispatchCart({ type: 'remove', lineId }),
      clear: () => dispatchCart({ type: 'clear' }),
      isDrawerOpen,
      announcement,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => {
        setDrawerOpen(false);
        setAnnouncement(null);
      },
    }),
    [products, collections, hydrated, lines, totals, addItem, isDrawerOpen, announcement],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
