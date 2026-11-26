import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Eyebrow } from './eyebrow';

/** Encabezado de sección: antetítulo con filete rojo y titular display en mayúsculas. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  as: Tag = 'h2',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'center' | 'left';
  as?: 'h1' | 'h2';
  className?: string;
}) {
  const centered = align === 'center';
  return (
    <header
      className={cn('flex flex-col gap-3', centered && 'items-center text-center', className)}
    >
      {eyebrow ? <Eyebrow align={align}>{eyebrow}</Eyebrow> : null}
      <Tag className="font-display text-[1.75rem] leading-[1.05] font-extrabold tracking-display text-fg uppercase sm:text-[2.5rem]">
        {title}
      </Tag>
      {description ? <p className="max-w-xl text-fg-muted">{description}</p> : null}
    </header>
  );
}
