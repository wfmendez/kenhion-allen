import { cn } from '@/lib/cn';

/**
 * Estado de una opción elegible (talla, filtro, pestaña). El dorado sólido queda reservado
 * para la acción principal: lo seleccionado usa el tinte dorado con texto y anillo dorados.
 * `className` añade tamaño y tipografía, sin colores ni bordes que choquen con estos.
 */
export function choiceClasses({ selected, className }: { selected: boolean; className?: string }) {
  return cn(
    'border transition-[color,background-color,border-color,box-shadow] duration-200 ease-lux',
    selected
      ? 'border-gold bg-gold-tint text-gold shadow-[inset_0_0_0_1px_var(--color-gold)]'
      : 'border-line-strong text-fg-muted hover:border-gold/60 hover:text-fg',
    className,
  );
}
