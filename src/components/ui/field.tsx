import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './icon';

const controlBase =
  'border border-line-strong bg-ink text-fg transition-[border-color,box-shadow] hover:border-fg-subtle focus:border-gold focus:shadow-focus focus:outline-none aria-invalid:border-red-light';

const controlSizes = {
  /** Campos de formulario. */
  md: 'w-full rounded-control px-4 py-3 placeholder:text-fg-subtle',
  /** Selects compactos en línea (talla en la cesta). Deja sitio al chevron a la derecha. */
  sm: 'h-8 rounded-full pr-8 pl-3 text-xs',
  /** Píldora con etiqueta display (Ordenar del catálogo). Deja sitio al chevron a la derecha. */
  pill: 'rounded-full py-2 pr-9 pl-4 font-display text-2xs font-bold tracking-label uppercase',
} as const;

/**
 * Clases de los controles de formulario: borde `line-strong` (3:1 frente al fondo, WCAG 1.4.11),
 * fondo hundido en negro y anillo de foco dorado. `className` solo debe añadir clases que no
 * choquen con las de la base (cn no fusiona clases de Tailwind).
 */
export function controlClasses({
  size = 'md',
  className,
}: { size?: keyof typeof controlSizes; className?: string } = {}) {
  return cn(controlBase, controlSizes[size], className);
}

/** Flecha de los selects nativos con `appearance-none`. Va dentro de un contenedor `relative`. */
export function SelectChevron({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <Icon
      name="chevronDown"
      size={size}
      className={cn(
        'pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gold',
        className,
      )}
    />
  );
}

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  children: (ids: { id: string; describedBy?: string }) => ReactNode;
  className?: string;
}

/**
 * Envoltura accesible: asocia label, ayuda y error con el control. El error no es `role="alert"`:
 * queda enlazado con aria-describedby y aria-invalid, y el formulario lo anuncia en un resumen.
 */
export function Field({ label, hint, error, children, className }: FieldShellProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      {children({ id, describedBy })}
      {hint ? (
        <p id={hintId} className="text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-light">
          <Icon name="alert" size={14} className="shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({
  label,
  hint,
  error,
  className,
  ...props
}: ComponentProps<'input'> & { label: string; hint?: string; error?: string }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={controlClasses()}
          {...props}
        />
      )}
    </Field>
  );
}

export function Textarea({
  label,
  hint,
  error,
  className,
  ...props
}: ComponentProps<'textarea'> & { label: string; hint?: string; error?: string }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          rows={3}
          className={controlClasses({ className: 'resize-y' })}
          {...props}
        />
      )}
    </Field>
  );
}

export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  className,
  ...props
}: ComponentProps<'select'> & {
  label: string;
  hint?: string;
  error?: string;
  options: readonly string[];
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy }) => (
        <div className="relative">
          <select
            id={id}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={controlClasses({
              // Mientras la opción vacía está elegida, el texto se ve como placeholder.
              className:
                "appearance-none pr-11 [&:has(option[value='']:checked)]:text-fg-subtle [&>option]:text-fg",
            })}
            {...props}
          >
            {placeholder ? <option value="">{placeholder}</option> : null}
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
      )}
    </Field>
  );
}
