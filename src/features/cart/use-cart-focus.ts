'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResolvedCartLine } from './pricing';

/** Atributos que el gestor de foco busca dentro del contenedor de la cesta. */
export const cartFocusAttrs = {
  /** Enlace con el nombre de cada línea: destino del foco tras eliminar una prenda. */
  lineName: 'data-cart-line-name',
  /** Select de talla de cada línea (valor = lineId): el foco vuelve a él tras cambiar la talla. */
  sizeSelect: 'data-cart-size-select',
  /** Título del estado vacío (tabIndex -1): destino del foco cuando la cesta se queda vacía. */
  emptyTitle: 'data-cart-empty-title',
} as const;

type PendingFocus = { kind: 'index'; index: number } | { kind: 'size'; lineId: string };

/**
 * Eliminar una línea, bajar su cantidad a 0, vaciar la cesta o cambiar la talla (que cambia el
 * lineId y remonta la fila) desmontan el control enfocado y el foco caería en <body>. Este gestor
 * recuerda a dónde debe ir el foco y lo mueve tras el commit: a la línea que ocupa ahora esa
 * posición (o la anterior), al select de la nueva talla o al título de la cesta vacía. Además
 * expone un mensaje para una región role="status" (WCAG 2.4.3 y 4.1.3).
 */
export function useCartFocus(lines: ResolvedCartLine[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pending = useRef<PendingFocus | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const target = pending.current;
    const root = containerRef.current;
    if (!target || !root) return;
    pending.current = null;
    let el: HTMLElement | null = null;
    if (target.kind === 'size') {
      el = root.querySelector<HTMLElement>(
        `[${cartFocusAttrs.sizeSelect}="${CSS.escape(target.lineId)}"]`,
      );
    } else {
      const names = root.querySelectorAll<HTMLElement>(`[${cartFocusAttrs.lineName}]`);
      el =
        names[Math.min(target.index, names.length - 1)] ??
        root.querySelector<HTMLElement>(`[${cartFocusAttrs.emptyTitle}]`);
    }
    el?.focus();
  }, [lines]);

  /** Llamar justo antes de quitar la línea `index` (botón Eliminar o cantidad a 0). */
  const lineRemoved = useCallback((line: ResolvedCartLine, index: number) => {
    pending.current = { kind: 'index', index };
    setStatus(
      `Eliminado: ${line.product.name}, color ${line.colorOption.name}, talla ${line.size}`,
    );
  }, []);

  /** Llamar justo antes de cambiar la talla; `lineId` es el de la línea con la talla nueva. */
  const sizeChanged = useCallback((lineId: string) => {
    pending.current = { kind: 'size', lineId };
  }, []);

  /** Llamar justo antes de vaciar la cesta. */
  const cleared = useCallback(() => {
    pending.current = { kind: 'index', index: 0 };
    setStatus('Cesta vaciada');
  }, []);

  return { containerRef, status, lineRemoved, sizeChanged, cleared };
}
