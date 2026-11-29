import { Inter, Montserrat, Pinyon_Script } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

/**
 * Fuente script de marca: Pinyon Script (Google Fonts, licencia OFL), elegida por el cliente
 * como alternativa gratuita a Sloop Script Pro (ADR 0006). Las imágenes para compartir usan
 * la misma fuente en TTF (src/assets/og/PinyonScript-Regular.ttf).
 */
export const brandScript = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-brand-script',
  display: 'swap',
});

export const fontVariables = [inter.variable, montserrat.variable, brandScript.variable].join(' ');
