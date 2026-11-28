import { homePath, shopPath } from '@/lib/routes';
import { infoNav, mainNav } from './navigation';

describe('navegación', () => {
  it('cada enlace principal es único', () => {
    const hrefs = mainNav.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it('los enlaces institucionales del footer excluyen Inicio y Tienda por ruta, no por posición', () => {
    const hrefs = infoNav.map((item) => item.href);
    expect(hrefs).not.toContain(homePath);
    expect(hrefs).not.toContain(shopPath);
    expect(hrefs).toHaveLength(mainNav.length - 2);
  });
});
