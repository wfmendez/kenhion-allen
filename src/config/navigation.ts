import {
  aboutPath,
  contactPath,
  faqPath,
  galleryPath,
  homePath,
  servicesPath,
  shopPath,
} from '@/lib/routes';

export interface NavItem {
  label: string;
  href: string;
}

/** Navegación principal del header y del menú móvil. */
export const mainNav: NavItem[] = [
  { label: 'Inicio', href: homePath },
  { label: 'Tienda', href: shopPath },
  { label: 'Servicios', href: servicesPath },
  { label: 'Galería', href: galleryPath },
  { label: 'Nosotros', href: aboutPath },
  { label: 'Preguntas', href: faqPath },
  { label: 'Contacto', href: contactPath },
];

/** Enlaces institucionales del footer: todo lo de la navegación principal salvo Inicio y Tienda. */
export const infoNav: NavItem[] = mainNav.filter(
  (item) => item.href !== homePath && item.href !== shopPath,
);

/** Accesos directos a la tienda para el footer. */
export const shopNav: NavItem[] = [
  { label: 'Colección KA ELITE', href: shopPath },
  { label: 'Caballero', href: `${shopPath}?genero=caballero` },
  { label: 'Dama', href: `${shopPath}?genero=dama` },
];

/** Marca como activo el enlace exacto o cualquier subruta ("/tienda" en "/tienda/ka-elite"). */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === homePath) return pathname === homePath;
  return pathname === href || pathname.startsWith(`${href}/`);
}
