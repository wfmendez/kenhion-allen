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
 * El error va justo bajo el control y antes de la ayuda: en dos campos vecinos (uno con ayuda y
 * otro sin ella) los mensajes rojos quedan a la misma altura.
 */
export function Field({ label, hint, error, children, className }: FieldShellProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      {children({ id, describedBy })}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-light">
          <Icon name="alert" size={14} className="shrink-0" />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-fg-subtle">
          {hint}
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

/**
 * Grupo de opciones como tarjetas seleccionables (pocas opciones que conviene ver de entrada):
 * <fieldset> con <legend>, y ayuda y error asociados con aria-describedby como en Field.
 * Las opciones son `RadioCard` (o subgrupos `RadioCardSubgroup`) dentro de `children`.
 */
export function RadioCardGroup({
  legend,
  hint,
  error,
  children,
  className,
}: {
  legend: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset aria-describedby={describedBy} className={cn('flex flex-col gap-3', className)}>
      <legend className="mb-1.5 text-sm font-medium text-fg">{legend}</legend>
      {children}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-light">
          <Icon name="alert" size={14} className="shrink-0" />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Subgrupo con título dentro de un RadioCardGroup (p. ej. "Agencia nacional", "En Maracay"). */
export function RadioCardSubgroup({
  legend,
  children,
  className,
}: {
  legend: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-display text-2xs font-bold tracking-label text-fg-muted uppercase">
        {legend}
      </legend>
      <div className={className}>{children}</div>
    </fieldset>
  );
}

/**
 * Opción de un RadioCardGroup: radio nativo (oculto visualmente, sigue siendo el control) dentro
 * de un <label> que hace de tarjeta. Seleccionada: borde dorado y tinte dorado (el dorado sólido
 * queda para la acción principal).
 */
export function RadioCard({
  label,
  invalid = false,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & { label: string; invalid?: boolean }) {
  return (
    <label
      className={cn(
        'group flex min-h-12 cursor-pointer items-center gap-3 rounded-control border bg-ink px-4 py-3 text-sm text-fg-muted transition-[color,background-color,border-color,box-shadow] duration-200 ease-lux',
        'hover:border-fg-subtle hover:text-fg has-checked:border-gold has-checked:bg-gold-tint has-checked:text-fg has-focus-visible:shadow-focus',
        invalid ? 'border-red-light' : 'border-line-strong',
        className,
      )}
    >
      {/*
        aria-invalid también en cada radio, como en Input/Select: al llegar con el foco (p. ej. desde
        el resumen de errores) el lector anuncia que el campo no es válido. ARIA 1.2 solo lo lista
        en radiogroup, pero el grupo de envío anida subgrupos y no puede ser un radiogroup; los
        lectores (NVDA, JAWS, VoiceOver) sí lo anuncian en el radio y axe lo admite.
      */}
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props -- ver el comentario de arriba */}
      <input type="radio" aria-invalid={invalid || undefined} className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="grid size-4 shrink-0 place-items-center rounded-full border border-line-strong group-has-checked:border-gold"
      >
        <span className="size-2 scale-0 rounded-full bg-gold transition-transform duration-200 ease-lux group-has-checked:scale-100" />
      </span>
      <span className="leading-snug">{label}</span>
    </label>
  );
}
