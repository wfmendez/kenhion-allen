'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { DEFAULT_GALLERY_FOCUS, type GalleryImage } from '@/data/gallery';
import { cn } from '@/lib/cn';
import { PHOTO_QUALITY } from '@/lib/images';

const navButtonClass =
  'absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-ink/75 text-fg backdrop-blur transition-colors hover:text-gold';

/**
 * Galería con ritmo: la primera foto ocupa dos columnas (y dos filas desde lg) y el resto va en
 * 3:4, de modo que 1 + 8 llena las filas. El lightbox se recorre con anterior/siguiente y con las
 * flechas del teclado.
 */
export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : images[activeIndex];
  const total = images.length;

  const open = activeIndex !== null;

  const step = (delta: number) =>
    setActiveIndex((i) => (i === null ? i : (i + delta + total) % total));

  // Flechas del teclado mientras el lightbox está abierto (el foco puede estar en cualquier botón).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = e.key === 'ArrowLeft' ? -1 : 1;
      setActiveIndex((i) => (i === null ? i : (i + delta + total) % total));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, total]);

  return (
    <>
      <ul className="grid w-full grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {images.map((img, i) => {
          const featured = i === 0;
          return (
            <li key={img.src} className={cn(featured && 'col-span-2 lg:row-span-2')}>
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                className={cn(
                  'group relative block w-full overflow-hidden rounded-card border border-line',
                  featured ? 'aspect-[4/5] lg:aspect-auto lg:h-full' : 'aspect-[3/4]',
                )}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes={
                    featured
                      ? '(min-width: 1280px) 830px, (min-width: 1024px) 66vw, 100vw'
                      : '(min-width: 1280px) 400px, (min-width: 1024px) 33vw, 50vw'
                  }
                  quality={PHOTO_QUALITY}
                  style={{ objectPosition: img.focus ?? DEFAULT_GALLERY_FOCUS }}
                  className="object-cover transition-transform duration-500 ease-lux motion-safe:group-hover:scale-105"
                />
                <span className="absolute inset-0 grid place-items-center bg-ink/60 font-display text-2xs font-bold tracking-label text-gold uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  Ampliar
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Modal
        open={open}
        onClose={() => setActiveIndex(null)}
        title={active?.alt ?? 'Imagen'}
        hideTitle
        size="xl"
      >
        {active && activeIndex !== null ? (
          <div className="flex flex-col gap-3">
            <div className="relative mx-auto aspect-[9/16] max-h-[70dvh] w-full max-w-md">
              <Image
                key={active.src}
                src={active.src}
                alt={active.alt}
                fill
                sizes="(min-width: 640px) 448px, 90vw"
                quality={PHOTO_QUALITY}
                className="animate-fade-in object-contain"
              />
              {total > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className={cn(navButtonClass, 'left-2')}
                  >
                    <Icon name="chevronLeft" label="Anterior" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className={cn(navButtonClass, 'right-2')}
                  >
                    <Icon name="chevronRight" label="Siguiente" />
                  </button>
                </>
              ) : null}
            </div>
            <div className="mx-auto flex w-full max-w-md items-baseline justify-between gap-4">
              <p className="text-sm text-fg-muted">{active.alt}</p>
              <p
                aria-live="polite"
                className="shrink-0 font-display text-2xs font-bold tracking-label text-fg-muted"
              >
                {activeIndex + 1} / {total}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
