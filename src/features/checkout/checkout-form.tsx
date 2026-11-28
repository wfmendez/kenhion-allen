'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Input,
  RadioCard,
  RadioCardGroup,
  RadioCardSubgroup,
  Select,
  Textarea,
} from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { LOCAL_DELIVERY_OPTIONS, PAYMENT_METHODS, SHIPPING_CARRIERS } from '@/config/business';
import { VENEZUELA_STATES } from '@/data/venezuela-states';
import { useCart } from '@/features/cart/cart-context';
import {
  customerSchema,
  emptyCustomer,
  type Customer,
  type CustomerInput,
} from '@/lib/schemas/customer';
import { formatUSD } from '@/lib/money';
import { confirmationPath } from '@/lib/routes';
import { createOrder } from './create-order';
import { submitOrder } from './submit-order';

/** Nombre visible de cada campo, en el orden del formulario (resumen de errores). */
const FIELD_LABELS: Record<keyof CustomerInput, string> = {
  name: 'Nombre y apellido',
  idNumber: 'Cédula o RIF',
  phone: 'Teléfono (WhatsApp)',
  email: 'Correo',
  shippingAgency: '¿Cómo lo recibes?',
  state: 'Estado',
  city: 'Ciudad',
  address: 'Dirección',
  paymentMethod: 'Método de pago',
  notes: 'Notas para la tienda',
};
const FIELD_ORDER = Object.keys(FIELD_LABELS) as (keyof CustomerInput)[];

export function CheckoutForm() {
  const { lines, totals, collections } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<CustomerInput, unknown, Customer>({
    resolver: zodResolver(customerSchema),
    defaultValues: emptyCustomer,
    mode: 'onTouched',
    // El foco va al resumen de errores (no al primer campo): así se anuncia cuántos hay.
    shouldFocusError: false,
  });

  // Los errores de cada campo no son role="alert" (serían 8 anuncios seguidos): tras intentar
  // enviar, un único resumen avisa de cuántos campos hay que revisar y lleva a cada uno.
  const errorFields = FIELD_ORDER.filter((field) => errors[field]);
  const errorCount = errorFields.length;
  const summaryRef = useRef<HTMLDivElement>(null);
  const handledSubmit = useRef(0);
  useEffect(() => {
    if (submitCount === handledSubmit.current) return;
    handledSubmit.current = submitCount;
    if (errorCount > 0) summaryRef.current?.focus();
  }, [submitCount, errorCount]);

  const onSubmit = handleSubmit(async (customer) => {
    try {
      const order = createOrder({ lines, collections, customer });
      await submitOrder(order);
      router.push(confirmationPath);
    } catch {
      toast('No pudimos procesar el pedido. Intenta de nuevo.', 'error');
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      {submitCount > 0 && errorCount > 0 ? (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          className="flex flex-col gap-3 rounded-card border border-red/40 bg-red/10 p-4 text-sm text-fg"
        >
          <p className="flex items-center gap-2 font-semibold">
            <Icon name="alert" size={18} className="shrink-0 text-red-light" />
            {errorCount === 1 ? 'Revisa 1 campo marcado.' : `Revisa ${errorCount} campos marcados.`}
          </p>
          <ul className="flex flex-wrap gap-2">
            {errorFields.map((field) => (
              <li key={field}>
                <button
                  type="button"
                  onClick={() => setFocus(field)}
                  className="inline-flex min-h-9 items-center rounded-full border border-line-strong px-3 text-xs text-fg transition-colors hover:border-red-light"
                >
                  {FIELD_LABELS[field]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 panel-title">1. Tus datos</legend>
        <Input
          label="Nombre y apellido"
          autoComplete="name"
          error={errors.name?.message}
          className="sm:col-span-2"
          {...register('name')}
        />
        <Input
          label="Cédula o RIF"
          placeholder="V-12345678"
          hint="Aparece en tu comprobante de pedido"
          error={errors.idNumber?.message}
          {...register('idNumber')}
        />
        <Input
          label="Teléfono (WhatsApp)"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0412-1234567"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label="Correo (opcional)"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          className="sm:col-span-2"
          {...register('email')}
        />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 panel-title">2. Envío</legend>
        <RadioCardGroup
          legend="¿Cómo lo recibes?"
          error={errors.shippingAgency?.message}
          className="sm:col-span-2"
        >
          <RadioCardSubgroup
            legend="Agencia nacional"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {SHIPPING_CARRIERS.map((option) => (
              <RadioCard
                key={option}
                label={option}
                value={option}
                invalid={Boolean(errors.shippingAgency)}
                {...register('shippingAgency')}
              />
            ))}
          </RadioCardSubgroup>
          <RadioCardSubgroup legend="En Maracay" className="grid gap-3 sm:grid-cols-2">
            {LOCAL_DELIVERY_OPTIONS.map((option) => (
              <RadioCard
                key={option}
                label={option}
                value={option}
                invalid={Boolean(errors.shippingAgency)}
                {...register('shippingAgency')}
              />
            ))}
          </RadioCardSubgroup>
        </RadioCardGroup>
        <Select
          label="Estado"
          options={VENEZUELA_STATES}
          placeholder="Selecciona tu estado"
          autoComplete="address-level1"
          error={errors.state?.message}
          {...register('state')}
        />
        <Input
          label="Ciudad"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <Textarea
          label="Dirección"
          placeholder="Calle, urbanización o sector, casa/apto y punto de referencia"
          autoComplete="street-address"
          error={errors.address?.message}
          className="sm:col-span-2"
          {...register('address')}
        />
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-5 panel-title">3. Pago</legend>
        <RadioCardGroup
          legend="Método de pago"
          hint="Te enviaremos los datos de pago por WhatsApp"
          error={errors.paymentMethod?.message}
        >
          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_METHODS.map((option) => (
              <RadioCard
                key={option}
                label={option}
                value={option}
                invalid={Boolean(errors.paymentMethod)}
                {...register('paymentMethod')}
              />
            ))}
          </div>
        </RadioCardGroup>
        <Textarea
          label="Notas para la tienda (opcional)"
          placeholder="Horario de entrega, empaque para regalo…"
          error={errors.notes?.message}
          {...register('notes')}
        />
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-line pt-6">
        <p className="flex items-baseline justify-between gap-3 text-sm text-fg-muted">
          <span>Total del pedido</span>
          <span className="font-display text-lg font-extrabold text-gold tabular-nums">
            {formatUSD(totals.totalCents)} <span className="text-xs text-fg-subtle">USD</span>
          </span>
        </p>
        <Button type="submit" size="lg" fullWidth disabled={isSubmitting || lines.length === 0}>
          {isSubmitting ? 'Procesando…' : 'Confirmar pedido'}
        </Button>
        <p className="flex items-start gap-2 text-sm text-fg-muted">
          <Icon name="lock" size={16} className="mt-0.5 shrink-0 text-gold" />
          Tus datos solo se usan para generar el comprobante y el mensaje de WhatsApp. No se guardan
          en ningún servidor.
        </p>
      </div>
    </form>
  );
}
