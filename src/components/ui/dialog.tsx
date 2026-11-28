'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './icon';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Oculta visualmente el título (sigue disponible para lectores de pantalla). */
  hideTitle?: boolean;
  children: ReactNode;
  /** Pie fijo bajo el área con scroll: acciones que siempre deben verse (CTA, WhatsApp). */
  footer?: ReactNode;
  className?: string;
  variant?: 'modal' | 'drawer';
  /**
   * Colocación del modal en móvil (< sm): centrado, pegado arriba (búsqueda) o como hoja
   * inferior (sheet). En escritorio siempre va centrado.
   */
  placement?: 'center' | 'top' | 'sheet';
  /** Ancho máximo del modal: md (formularios, listas) o xl (lightbox). */
  size?: 'md' | 'xl';
}

/**
 * Base de Modal y Drawer sobre <dialog> nativo: el navegador se encarga de atrapar el foco,
 * cerrar con Esc, devolver el foco al elemento que lo abrió y bloquear el contenido de fondo.
 */
function BaseDialog({
  open,
  onClose,
  title,
  hideTitle,
  children,
  footer,
  className,
  variant = 'modal',
  placement = 'center',
  size = 'md',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const modal = variant === 'modal';

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Clic en el fondo (fuera del contenido) cierra el diálogo.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        'bg-transparent p-0 text-fg open:animate-fade-in',
        modal && 'm-auto w-[calc(100%-2rem)]',
        modal && (size === 'xl' ? 'max-w-4xl' : 'max-w-2xl'),
        modal &&
          placement === 'top' &&
          'max-sm:mt-0 max-sm:mb-auto max-sm:w-full max-sm:max-w-none',
        modal &&
          placement === 'sheet' &&
          'max-sm:mt-auto max-sm:mb-0 max-sm:w-full max-sm:max-w-none',
        variant === 'drawer' &&
          'm-0 ml-auto h-dvh max-h-dvh w-full max-w-md open:animate-slide-in-right',
      )}
    >
      <div
        className={cn(
          'relative flex flex-col border border-line bg-surface-raised shadow-panel',
          modal && 'max-h-[calc(100dvh-2rem)] rounded-card',
          modal &&
            placement === 'top' &&
            'max-sm:max-h-dvh max-sm:rounded-t-none max-sm:border-t-0',
          modal &&
            placement === 'sheet' &&
            'max-sm:max-h-[calc(100dvh-1rem)] max-sm:rounded-b-none max-sm:border-b-0',
          variant === 'drawer' && 'h-full border-y-0 border-r-0',
          className,
        )}
      >
        {modal && placement === 'sheet' ? (
          <span
            aria-hidden
            className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line sm:hidden"
          />
        ) : null}
        <div
          className={cn(
            'flex items-center justify-between gap-4',
            // Sin título visible, la cabecera se reduce a la X flotante: no queda una franja vacía.
            hideTitle ? 'absolute top-3 right-3 z-10' : 'shrink-0 border-b border-line px-6 py-4',
          )}
        >
          <h2
            id={titleId}
            className={cn(
              'font-display text-sm font-bold tracking-label text-fg uppercase',
              hideTitle && 'sr-only',
            )}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'ml-auto grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-surface hover:text-gold',
              // Flotante, puede quedar sobre una foto (lightbox): lleva fondo propio.
              hideTitle && 'bg-ink/75 text-fg backdrop-blur',
            )}
          >
            <Icon name="close" label="Cerrar" />
          </button>
        </div>
        {/* Sin título visible, cada contenido deja sitio a la X donde la necesite (no toda la columna). */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer ? (
          <div className="shrink-0 border-t border-line bg-surface-raised px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}

export function Modal(props: Omit<DialogProps, 'variant'>) {
  return <BaseDialog {...props} variant="modal" />;
}

export function Drawer(props: Omit<DialogProps, 'variant' | 'placement' | 'size'>) {
  return <BaseDialog {...props} variant="drawer" />;
}
