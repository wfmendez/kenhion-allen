import { siteConfig } from '@/config/site';

/** Enlace wa.me con el mensaje ya codificado. */
export function buildWhatsAppUrl(
  message: string,
  phone: string = siteConfig.contact.whatsappNumber,
): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Enlace wa.me para abrir el chat sin mensaje predefinido (footer, contacto). */
export function whatsAppChatUrl(phone: string = siteConfig.contact.whatsappNumber): string {
  return `https://wa.me/${phone}`;
}

/** Saludo predefinido para consultas generales (menú móvil y página de contacto). */
export function whatsAppConsultUrl(): string {
  return buildWhatsAppUrl(`Hola ${siteConfig.name}, quisiera realizar una consulta.`);
}
