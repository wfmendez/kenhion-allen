import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { isActivePath } from '@/config/navigation';
import { cn } from '@/lib/cn';
import { Badge } from './badge';
import { Button, buttonClasses } from './button';
import { choiceClasses } from './choice';
import { Modal } from './dialog';
import { Eyebrow } from './eyebrow';
import { Input, Select } from './field';
import { Price } from './price';
import { ToastProvider, useToast } from './toast';

describe('utilidades', () => {
  it('cn descarta valores falsos', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });

  it('isActivePath distingue inicio y subrutas', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/tienda', '/')).toBe(false);
    expect(isActivePath('/tienda/ka-elite', '/tienda')).toBe(true);
    expect(isActivePath('/tiendas', '/tienda')).toBe(false);
  });
});

describe('Button', () => {
  it('es type="button" por defecto para no enviar formularios', () => {
    render(<Button>Añadir</Button>);
    expect(screen.getByRole('button', { name: 'Añadir' })).toHaveAttribute('type', 'button');
  });

  it('aplica variantes', () => {
    expect(buttonClasses({ variant: 'primary' })).toContain('bg-gold');
    expect(buttonClasses({ variant: 'whatsapp', fullWidth: true })).toContain('w-full');
  });
});

describe('choiceClasses', () => {
  it('el seleccionado usa el tinte dorado, nunca el dorado sólido de la acción', () => {
    const selected = choiceClasses({ selected: true }).split(' ');
    expect(selected).toContain('bg-gold-tint');
    expect(selected).toContain('text-gold');
    expect(selected).not.toContain('bg-gold');
  });

  it('en reposo usa el borde de control y texto secundario', () => {
    const idle = choiceClasses({ selected: false, className: 'px-4' });
    expect(idle).toContain('border-line-strong');
    expect(idle).toContain('text-fg-muted');
    expect(idle).toContain('px-4');
  });
});

describe('Price y Badge', () => {
  it('muestra el precio formateado y el anterior tachado', () => {
    render(<Price cents={2500} compareAtCents={2800} />);
    expect(screen.getByText('$25.00')).toBeInTheDocument();
    expect(screen.getByText('$28.00')).toHaveClass('line-through');
    expect(screen.getByText('Antes')).toHaveClass('sr-only');
  });

  it('renderiza el badge', () => {
    render(<Badge tone="red">Oferta</Badge>);
    expect(screen.getByText('Oferta')).toHaveClass('bg-red');
  });
});

describe('Input', () => {
  it('asocia label y error de forma accesible', () => {
    render(<Input label="Teléfono" error="Teléfono inválido" />);
    const input = screen.getByLabelText('Teléfono');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Teléfono inválido');
  });

  it('mantiene la ayuda junto al error y no anuncia el error como alerta', () => {
    render(<Input label="Cédula" hint="Aparece en tu comprobante" error="Escribe tu cédula" />);
    expect(screen.getByLabelText('Cédula')).toHaveAccessibleDescription(
      'Escribe tu cédula Aparece en tu comprobante',
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Select', () => {
  it('muestra el placeholder como opción vacía y una flecha decorativa', () => {
    const { container } = render(
      <Select label="Estado" options={['Aragua', 'Carabobo']} placeholder="Selecciona" />,
    );
    const select = screen.getByLabelText('Estado');
    expect(select).toHaveValue('');
    expect(select.className).toContain('appearance-none');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Eyebrow', () => {
  it('dibuja el filete rojo como decoración y lo duplica si va centrado', () => {
    const { container } = render(<Eyebrow align="center">Colección</Eyebrow>);
    expect(screen.getByText('Colección')).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(2);
  });

  it('puede ir sin filete', () => {
    const { container } = render(<Eyebrow rule="none">Al mayor</Eyebrow>);
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(0);
  });
});

describe('Modal', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Guía de tallas">
          <p>Contenido</p>
        </Modal>
      </>
    );
  }

  it('abre, se titula y cierra con el botón', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Abrir' }));
    const dialog = screen.getByRole('dialog', { name: 'Guía de tallas' });
    expect(dialog).toHaveAttribute('open');
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(dialog).not.toHaveAttribute('open');
  });

  it('renderiza el pie fijo fuera del área con scroll', async () => {
    const user = userEvent.setup();
    function WithFooter() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Abrir</Button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title="Cesta"
            footer={<Button>Finalizar</Button>}
          >
            <p>Contenido</p>
          </Modal>
        </>
      );
    }
    render(<WithFooter />);
    await user.click(screen.getByRole('button', { name: 'Abrir' }));
    const footerButton = screen.getByRole('button', { name: 'Finalizar' });
    expect(screen.getByText('Contenido').parentElement).not.toContainElement(footerButton);
  });
});

describe('Toast', () => {
  function Trigger() {
    const { toast } = useToast();
    return <Button onClick={() => toast('Añadido a la cesta', 'success')}>Notificar</Button>;
  }

  it('muestra la notificación y la cierra sola', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    act(() => screen.getByRole('button', { name: 'Notificar' }).click());
    expect(screen.getByText('Añadido a la cesta').closest('[aria-live="polite"]')).not.toBeNull();
    expect(screen.queryAllByRole('status')).toHaveLength(0);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText('Añadido a la cesta')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('falla con un mensaje claro fuera del provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Trigger />)).toThrow('useToast debe usarse dentro de <ToastProvider>');
  });
});
