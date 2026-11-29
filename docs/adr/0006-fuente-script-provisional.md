# 0006: Fuente script de marca

- **Estado:** aceptada (septiembre 2026). Actualizada en noviembre de 2026: Pinyon Script reemplaza a Great Vibes y deja de ser provisional.

## Contexto

La fuente de marca propuesta era **Sloop Script Pro** (Lipton Letter Design), comercial: hacía falta comprar la licencia web. Mientras tanto se usó Great Vibes. En noviembre de 2026 el cliente decidió no comprarla y usar una alternativa gratuita.

## Decisión

- Usar **Pinyon Script** (Google Fonts, licencia OFL) mediante el token `--font-script`. Se eligió entre seis alternativas gratuitas por ser la más parecida a Sloop: caligrafía formal con trazos finos y gruesos.
- Usarla solo en el nombre, el eslogan y los titulares decorativos, nunca en párrafos.
- Las imágenes para compartir usan la misma fuente en TTF (`src/assets/og/`), porque next/og no lee `.woff2`.

## Consecuencias

- No hay licencia que comprar ni renovar.
- Cambiar de fuente toca `src/styles/fonts.ts` y el TTF de `src/assets/og/` (subiendo `OG_DESIGN_VERSION`).
