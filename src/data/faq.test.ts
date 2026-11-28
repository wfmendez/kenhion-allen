import { PAYMENT_METHODS } from '@/config/business';
import { faq } from './faq';

describe('faq', () => {
  it('la respuesta de pagos menciona cada método de PAYMENT_METHODS', () => {
    const payments = faq.find((item) => /métodos de pago/.test(item.question));
    expect(payments).toBeDefined();
    for (const method of PAYMENT_METHODS) {
      expect(payments!.answer).toContain(method);
    }
  });

  it('no menciona bancos que el cliente no ha confirmado', () => {
    const text = faq.map((item) => item.answer).join(' ');
    expect(text).not.toMatch(/Banesco|Mercantil/);
  });
});
