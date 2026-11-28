import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { collections } from '@/data/collections';
import { collectionCampaignImage, gallery, heroImage } from '@/data/gallery';
import { products } from '@/data/products';
import { formatUSD, percentOf } from './money';
import { generateOrderNumber } from './order-number';
import {
  getCollectionBySlug,
  getCollections,
  getProductBySlug,
  getProducts,
  getProductsByCollection,
} from './repositories/product-repository';
import {
  collectionSchema,
  getPrimaryImage,
  getProductColor,
  productSchema,
} from './schemas/product';
import { readStorage, removeStorage, writeStorage } from './storage';

describe('datos del catálogo', () => {
  it('todos los productos y colecciones cumplen el esquema', () => {
    expect(() => z.array(productSchema).parse(products)).not.toThrow();
    expect(() => z.array(collectionSchema).parse(collections)).not.toThrow();
  });

  it('ids y slugs son únicos y cada colección existe', () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    const slugs = new Set(collections.map((c) => c.slug));
    expect(products.every((p) => slugs.has(p.collection))).toBe(true);
  });

  it('precios, tallas y colores coinciden con lo indicado por el cliente', () => {
    const summary = products.map((p) => [p.name, p.priceCents, p.colors.map((c) => c.slug)]);
    expect(summary).toEqual([
      ['Short de caballero', 2437, ['verde', 'negro', 'blanco']],
      ['Franela de compresión de caballero', 3312, ['verde', 'negro', 'blanco']],
      ['Conjunto biker + top', 4467, ['verde', 'negro']],
    ]);
    expect(products.every((p) => p.sizes.join() === 'S,M,L')).toBe(true);
    // El conjunto trae dos prendas y cuenta como 2 piezas al mayor; el resto, 1.
    expect(products.map((p) => p.wholesaleUnits)).toEqual([1, 1, 2]);
  });

  it('todas las imágenes del catálogo y la galería existen en /public', () => {
    const sources = [
      ...products.flatMap((p) => [
        ...p.colors.flatMap((c) => c.images.map((i) => i.src)),
        ...p.lifestyleImages.map((i) => i.src),
      ]),
      ...gallery.map((i) => i.src),
      heroImage.src,
      collectionCampaignImage.src,
    ];
    const missing = sources.filter((src) => !existsSync(join(process.cwd(), 'public', src)));
    expect(missing).toEqual([]);
    expect(sources.some((src) => /^https?:/.test(src))).toBe(false);
    expect(collectionCampaignImage.src).toMatch(/accion-08\.jpg$/);
  });

  it('getPrimaryImage usa el color pedido o el primero', () => {
    const short = products[0]!;
    expect(getPrimaryImage(short).src).toContain('/short/verde-frente.jpg');
    expect(getPrimaryImage(short, 'blanco').src).toContain('/short/blanco-frente.jpg');
    expect(getProductColor(short, 'no-existe').slug).toBe('verde');
  });

  it('el esquema rechaza colores repetidos e imágenes remotas', () => {
    const short = products[0]!;
    const repeated = { ...short, colors: [short.colors[0], short.colors[0]] };
    expect(productSchema.safeParse(repeated).success).toBe(false);
    const remote = {
      ...short,
      lifestyleImages: [{ src: 'https://ejemplo.com/foto.jpg', alt: 'x' }],
    };
    expect(productSchema.safeParse(remote).success).toBe(false);
  });

  it('el esquema rechaza un precio anterior menor que el actual', () => {
    const bad = { ...products[0], priceCents: 2000, compareAtPriceCents: 1000 };
    expect(productSchema.safeParse(bad).success).toBe(false);
  });
});

describe('product-repository', () => {
  it('consulta productos y colecciones', async () => {
    expect(await getProducts()).toHaveLength(3);
    expect((await getProductBySlug('conjunto-biker-top'))?.id).toBe(13);
    expect(await getProductBySlug('no-existe')).toBeUndefined();
    expect(await getProductsByCollection('ka-elite')).toHaveLength(3);
    expect((await getCollectionBySlug('ka-elite'))?.name).toBe('KA ELITE');
    expect(await getCollectionBySlug('pod')).toBeUndefined();
    expect((await getCollections()).map((c) => c.slug)).toEqual(['ka-elite']);
  });
});

describe('money', () => {
  it('formatea centavos como USD', () => {
    expect(formatUSD(2550)).toBe('$25.50');
    expect(formatUSD(123456)).toBe('$1,234.56');
  });
  it('calcula porcentajes redondeando', () => {
    expect(percentOf(1001, 0.15)).toBe(150);
  });
});

describe('generateOrderNumber', () => {
  it('usa el formato KA-AAAAMMDD-XXXX', () => {
    const n = generateOrderNumber(new Date('2026-09-05T15:00:00Z'), () => 0);
    expect(n).toBe('KA-20260905-2222');
    expect(generateOrderNumber()).toMatch(/^KA-\d{8}-[2-9A-Z]{4}$/);
  });

  it('toma la fecha en hora de Caracas aunque el dispositivo esté en otra zona', () => {
    // stubEnv/unstubAllEnvs restauran TZ tal como estaba (incluso si no existía), sin dejar
    // el texto "undefined" en process.env para los tests que corren después.
    vi.stubEnv('TZ', 'UTC');
    try {
      // 02:00 UTC del 11 de noviembre son las 22:00 del 10 de noviembre en Caracas (UTC-4).
      expect(generateOrderNumber(new Date('2026-11-11T02:00:00Z'), () => 0)).toBe(
        'KA-20261110-2222',
      );
      expect(generateOrderNumber(new Date('2026-11-11T04:00:00Z'), () => 0)).toBe(
        'KA-20261111-2222',
      );
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe('storage', () => {
  beforeEach(() => localStorage.clear());
  it('devuelve null si falta o no cumple el esquema', () => {
    expect(readStorage('x', z.number())).toBeNull();
    writeStorage('x', 'texto');
    expect(readStorage('x', z.number())).toBeNull();
    writeStorage('x', 5);
    expect(readStorage('x', z.number())).toBe(5);
    removeStorage('x');
    expect(readStorage('x', z.number())).toBeNull();
  });

  it('descarta un valor que no es JSON válido', () => {
    localStorage.setItem('x', '{roto');
    expect(readStorage('x', z.number())).toBeNull();
  });

  describe('sin almacenamiento disponible', () => {
    afterEach(() => vi.restoreAllMocks());

    it('nunca lanza si el navegador bloquea localStorage', () => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Bloqueado', 'SecurityError');
      });
      expect(readStorage('x', z.number())).toBeNull();
      expect(() => writeStorage('x', 5)).not.toThrow();
      expect(() => removeStorage('x')).not.toThrow();
    });

    it('en el servidor (sin window) no lee ni escribe', () => {
      localStorage.setItem('x', '5');
      vi.stubGlobal('window', undefined);
      try {
        expect(readStorage('x', z.number())).toBeNull();
        writeStorage('x', 6);
        removeStorage('x');
      } finally {
        vi.unstubAllGlobals();
      }
      expect(localStorage.getItem('x')).toBe('5');
    });

    it('nunca lanza si la cuota está llena', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Lleno', 'QuotaExceededError');
      });
      expect(() => writeStorage('x', 5)).not.toThrow();
      expect(readStorage('x', z.number())).toBeNull();
    });
  });
});
