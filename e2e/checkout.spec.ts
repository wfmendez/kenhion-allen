import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import {
  CART_KEY,
  captureWindowOpen,
  expectNoA11yViolations,
  openedUrls,
  readCart,
  seedCart,
} from './helpers';

test.describe('checkout con comprobante PDF', () => {
  test.beforeEach(async ({ page }) => {
    await captureWindowOpen(page);
    await seedCart(page, [
      { productId: 13, color: 'verde', size: 'M', qty: 4 },
      { productId: 11, color: 'negro', size: 'S', qty: 2 },
    ]);
  });

  test('ofrece las formas de envío y pago vigentes', async ({ page }) => {
    await page.goto('/checkout');
    const shipping = page.getByRole('group', { name: '¿Cómo lo recibes?' }).getByRole('radio');
    await expect(shipping).toHaveCount(6);
    const shippingNames = await shipping.evaluateAll((radios) =>
      radios.map((r) => (r as HTMLInputElement).value),
    );
    expect(shippingNames).toEqual([
      'MRW',
      'Zoom',
      'Tealca',
      'T-envíos',
      'Delivery en Maracay',
      'Entrega personal en Maracay',
    ]);
    const payment = page.getByRole('group', { name: 'Método de pago' }).getByRole('radio');
    await expect(payment).toHaveCount(4);
    const paymentNames = await payment.evaluateAll((radios) =>
      radios.map((r) => (r as HTMLInputElement).value),
    );
    expect(paymentNames).toEqual([
      'Pago Móvil',
      'Transferencia en Bolívares',
      'Binance',
      'Efectivo (USD)',
    ]);
  });

  test('valida los campos obligatorios', async ({ page }) => {
    await page.goto('/checkout');
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();
    await expect(page.getByText('Escribe tu nombre')).toBeVisible();
    await expect(page.getByText('Selecciona un método de pago')).toBeVisible();
    await expect(page).toHaveURL(/\/checkout$/);
    await expectNoA11yViolations(page);
  });

  test('pedido completo: formulario → confirmación → PDF → WhatsApp', async ({ page }) => {
    await page.goto('/checkout');

    await page.getByLabel('Nombre y apellido').fill('María José Núñez');
    await page.getByLabel('Cédula o RIF').fill('v 15.123.456');
    await page.getByLabel('Teléfono (WhatsApp)').fill('+58 424 123 4567');
    await page.getByLabel('Estado').selectOption('Mérida');
    await page.getByLabel('Ciudad').fill('Mérida');
    await page.getByLabel('Dirección').fill('Av. Las Américas, residencias Añil, apto 4-B');
    // Se pulsa la tarjeta visible, como un usuario: si quedara tapada, el clic fallaría.
    await page.locator('label', { hasText: 'T-envíos' }).click();
    await expect(page.getByRole('radio', { name: 'T-envíos' })).toBeChecked();
    await page.locator('label', { hasText: 'Binance' }).click();
    await expect(page.getByRole('radio', { name: 'Binance' })).toBeChecked();
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();

    await expect(page).toHaveURL(/\/checkout\/confirmacion$/);
    const orderNumber = page.getByText(/^KA-\d{8}-[2-9A-Z]{4}$/);
    await expect(orderNumber).toBeVisible();
    const number = (await orderNumber.textContent())!;
    // 4 × $44.67 + 2 × $24.37 = $227.42; −15% ($34.11) = $193.31
    await expect(page.getByRole('complementary')).toContainText('$193.31');

    // La confirmación sobrevive a una recarga (sessionStorage).
    await page.reload();
    await expect(page.getByText(number)).toBeVisible();

    // PDF
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar comprobante' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`Comprobante-${number}.pdf`);
    const pdf = await readFile((await download.path())!);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');

    // Antes de enviarlo, el cliente añade 2 conjuntos más a la cesta (4 del pedido + 2 nuevos).
    await page.evaluate((key) => {
      const cart = JSON.parse(localStorage.getItem(key)!);
      cart.lines[0].qty = 6;
      localStorage.setItem(key, JSON.stringify(cart));
    }, CART_KEY);
    await page.reload();
    await expect(page.getByText(number)).toBeVisible();

    // WhatsApp
    await page.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    const [url] = await openedUrls(page);
    const message = decodeURIComponent(url!.split('text=')[1]!);
    expect(message).toContain(`*Orden:* ${number}`);
    expect(message).toContain('Cédula/RIF: V-15123456');
    expect(message).toContain('Teléfono: 0424-1234567');
    expect(message).toContain('Color: Verde');
    expect(message).toContain('Envío: T-envíos');
    expect(message).toContain('Pago: Binance');
    expect(message).toContain('*TOTAL A PAGAR: $193.31 USD*');
    await expect(page.getByRole('status').filter({ hasText: 'Abrimos WhatsApp' })).toBeVisible();

    // Se quitan solo las prendas del pedido, una vez aunque se reenvíe: quedan los 2 añadidos.
    await page.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    await expect.poll(async () => (await openedUrls(page)).length).toBe(2);
    await expect
      .poll(() => readCart(page))
      .toEqual([expect.objectContaining({ productId: 13, color: 'verde', size: 'M', qty: 2 })]);

    // Tras recargar no se vuelve a restar, y no quedan datos personales en localStorage.
    await page.reload();
    await page.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Abrimos WhatsApp' })).toBeVisible();
    await expect
      .poll(() => readCart(page))
      .toEqual([expect.objectContaining({ productId: 13, color: 'verde', size: 'M', qty: 2 })]);
    const local = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(local).not.toContain('Núñez');

    await expectNoA11yViolations(page);
  });

  test('con la cesta vacía, el checkout invita a volver a la tienda', async ({ page }) => {
    await page.goto('/checkout');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByRole('main').getByText('Tu cesta está vacía')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirmar pedido' })).toHaveCount(0);
  });

  test('sin pedido en la pestaña, la confirmación lo explica', async ({ page }) => {
    await page.goto('/checkout/confirmacion');
    await expect(page.getByText('No encontramos un pedido reciente')).toBeVisible();
  });
});
