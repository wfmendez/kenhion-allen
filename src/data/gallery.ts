export interface GalleryImage {
  src: string;
  alt: string;
  /**
   * Foco del recorte (`object-position`) cuando la foto se muestra en un marco más ancho que ella.
   * Las capturas son verticales 9:16 con la cabeza arriba: por defecto se ancla arriba para que
   * el recorte no deje a la atleta sin cara. Se indica solo donde el centro es mejor.
   */
  focus?: string;
}

const ACTION = '/images/ka-elite/accion';

/** Fotos de la colección KA ELITE en uso (capturas de los videos de la marca). */
export const gallery: GalleryImage[] = [
  { src: `${ACTION}/accion-01.jpg`, alt: 'Atleta en bicicleta de aire con el conjunto verde' },
  {
    src: `${ACTION}/accion-02.jpg`,
    alt: 'Atleta levantando una barra con la franela de compresión',
  },
  { src: `${ACTION}/accion-03.jpg`, alt: 'Atleta en anillas con el conjunto verde' },
  {
    src: `${ACTION}/accion-04.jpg`,
    alt: 'Boxeador entrenando con la franela de compresión blanca',
  },
  { src: `${ACTION}/accion-05.jpg`, alt: 'Atleta calentando con el conjunto negro' },
  {
    src: `${ACTION}/accion-06.jpg`,
    alt: 'Atleta entrenando con el short de caballero negro',
    focus: 'center',
  },
  { src: `${ACTION}/accion-07.jpg`, alt: 'Atleta descansando con el conjunto negro' },
  { src: `${ACTION}/accion-08.jpg`, alt: 'Atleta entrenando con pesas rusas' },
  {
    src: `${ACTION}/accion-09.jpg`,
    alt: 'Detalle del emblema en la espalda del top negro',
    focus: 'center 55%',
  },
];

/** Foco por defecto del recorte de las fotos de la galería. */
export const DEFAULT_GALLERY_FOCUS = 'center top';

export const heroImage: GalleryImage = gallery[2]!;

/** Foto de campaña de la cabecera de la colección KA ELITE (accion-08). */
export const collectionCampaignImage: GalleryImage = gallery[7]!;

/** Foto de la página Nosotros (accion-07). */
export const aboutImage: GalleryImage = gallery[6]!;

/** Selección corta para la franja del inicio. */
export const homeGallery: GalleryImage[] = [gallery[0]!, gallery[1]!, gallery[4]!, gallery[3]!];
