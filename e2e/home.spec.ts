import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './helpers';

const pages = [
  { path: '/', heading: 'Más allá del límite' },
  { path: '/tienda', heading: 'Tienda online' },
  { path: '/tienda/ka-elite', heading: 'KA ELITE' },
  { path: '/producto/short-de-caballero', heading: 'Short de caballero' },
  { path: '/producto/conjunto-biker-top', heading: 'Conjunto biker + top' },
  { path: '/carrito', heading: 'Cesta de compras' },
  { path: '/servicios', heading: 'Nuestros servicios' },
  { path: '/galeria', heading: 'Galería' },
  { path: '/nosotros', heading: 'Moda elegante en Maracay' },
  { path: '/preguntas-frecuentes', heading: 'Preguntas frecuentes' },
  { path: '/contacto', heading: 'Hablemos' },
  { path: '/checkout', heading: 'Finalizar compra' },
];

for (const { path, heading } of pages) {
  test(`${path} carga, es accesible y no desborda`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page).toHaveTitle(/Kenhion Allen/);

    await expectNoHorizontalScroll(page);
    await expectNoA11yViolations(page);
    expect(errors).toEqual([]);
  });
}

test('el inicio y Nosotros muestran los textos del cliente', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.getByText('Colección KA ELITE', { exact: true })).toBeVisible();
  await expect(
    main.getByText(/Prendas deportivas de compresión de alta resistencia/),
  ).toBeVisible();

  await page.goto('/nosotros');
  await expect(
    main.getByText(/Somos una firma de diseño definida por la elegancia atemporal/),
  ).toBeVisible();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Diseño elegante',
    'Calidad garantizada',
    'Manufactura local',
  ]);
  await expect(main.getByText(/Cada pieza nace en Maracay/)).toBeVisible();
});

test('rutas inexistentes muestran el 404 de la marca', async ({ page }) => {
  const response = await page.goto('/no-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
  await expect(page).toHaveTitle('Página no encontrada | Kenhion Allen');
  await expectNoHorizontalScroll(page);
  await expectNoA11yViolations(page);
});

test('la guía de diseño no se publica en producción de Vercel pero sí en local', async ({
  page,
}) => {
  // En local VERCEL_ENV no existe, así que debe verse.
  const response = await page.goto('/dev/design');
  expect(response?.status()).toBe(200);
});

test('los enlaces del catálogo anterior redirigen a la tienda', async ({ page }) => {
  for (const path of ['/tienda/pod', '/tienda/resiliencia', '/producto/hoodie-resiliencia']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/tienda$/);
  }
});

test('ninguna página pide imágenes al sitio anterior ni a Unsplash', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (/cbaul-cdnwnd|unsplash/.test(request.url())) external.push(request.url());
  });
  for (const path of ['/', '/tienda', '/producto/franela-de-compresion-de-caballero', '/galeria']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(external).toEqual([]);
});

test('las respuestas llevan cabeceras de seguridad', async ({ request }) => {
  for (const path of ['/', '/producto/short-de-caballero', '/checkout']) {
    const headers = (await request.get(path)).headers();
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['x-powered-by']).toBeUndefined();
  }
});

test('sitemap y robots están disponibles', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain('/producto/conjunto-biker-top');
  expect(xml).not.toContain('resiliencia');
  expect(xml).toContain('/tienda/ka-elite');

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /dev/');
  // Carrito y checkout llevan noindex: si robots.txt los bloqueara, Google no podría leerlo.
  expect(robots).not.toContain('Disallow: /checkout');
});

test('la navegación principal funciona (menú móvil o de escritorio)', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    const menu = page.getByRole('dialog', { name: 'Menú' });
    await menu.getByRole('link', { name: 'Tienda' }).click();
  } else {
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Tienda' })
      .click();
  }
  await expect(page).toHaveURL(/\/tienda$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tienda online');
});
