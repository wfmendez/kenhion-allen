import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, seedCart } from './helpers';

/**
 * Auditoría axe (WCAG 2.2 AA) de las superficies que solo existen con un diálogo abierto:
 * cesta, búsqueda, guía de tallas, galería ampliada, menú móvil y confirmación de vaciar cesta.
 * Se audita solo el <dialog> abierto: el resto de la página queda inerte mientras tanto.
 */

test.beforeEach(async ({ page }) => {
  // Sin animaciones: axe no debe medir el contraste a mitad del fundido de entrada.
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function auditOpenDialog(page: Page, name: string | RegExp) {
  await expect(page.getByRole('dialog', { name })).toBeVisible();
  await expectNoA11yViolations(page, { include: 'dialog[open]' });
}

test('la cesta abierta con productos es accesible', async ({ page }) => {
  await seedCart(page, [
    { productId: 13, color: 'verde', size: 'M', qty: 2 },
    { productId: 11, color: 'negro', size: 'S', qty: 1 },
  ]);
  await page.goto('/');
  await page.getByRole('button', { name: /^Abrir cesta/ }).click();
  await auditOpenDialog(page, 'Cesta de compras');
});

test('la cesta abierta sin productos es accesible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Abrir cesta/ }).click();
  await auditOpenDialog(page, 'Cesta de compras');
});

test('la búsqueda con resultados es accesible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar prendas' }).click();
  await page.getByPlaceholder('¿Qué estás buscando?').fill('compresion');
  const dialog = page.getByRole('dialog', { name: 'Buscar prendas' });
  await expect(dialog.getByRole('link', { name: /compresión/i }).first()).toBeVisible();
  await auditOpenDialog(page, 'Buscar prendas');
});

test('la guía de tallas es accesible', async ({ page }) => {
  await page.goto('/producto/franela-de-compresion-de-caballero');
  await page
    .getByRole('button', { name: /Guía de tallas/ })
    .first()
    .click();
  await auditOpenDialog(page, 'Guía de tallas (cm)');
});

test('la galería ampliada es accesible', async ({ page }) => {
  await page.goto('/galeria');
  await page
    .getByRole('main')
    .getByRole('button', { name: /Atleta levantando una barra/ })
    .first()
    .click();
  await expect(page.getByRole('button', { name: 'Siguiente' })).toBeVisible();
  await expectNoA11yViolations(page, { include: 'dialog[open]' });
});

test('el menú móvil es accesible', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'El menú en diálogo solo existe en móvil');
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await auditOpenDialog(page, 'Menú');
});

test('la confirmación de vaciar la cesta es accesible', async ({ page }) => {
  await seedCart(page, [{ productId: 13, color: 'verde', size: 'M', qty: 2 }]);
  await page.goto('/carrito');
  await page.getByRole('button', { name: 'Vaciar cesta' }).click();
  await auditOpenDialog(page, '¿Vaciar la cesta?');
});
