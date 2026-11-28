import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const tones = {
  gold: 'text-gold',
  'on-accent': 'text-on-accent',
} as const;

/**
 * Antetítulo de marca: display en mayúsculas con tracking amplio y, por defecto, el filete rojo
 * de 1px delante (y detrás si va centrado).
 */
export function Eyebrow({
  children,
  rule = 'red',
  align = 'left',
  tone = 'gold',
  as: Tag = 'p',
  className,
}: {
  children: ReactNode;
  rule?: 'red' | 'none';
  align?: 'left' | 'center';
  tone?: keyof typeof tones;
  as?: 'p' | 'span' | 'div';
  className?: string;
}) {
  const showRule = rule === 'red';
  return (
    <Tag
      className={cn(
        'flex items-center gap-3 font-display text-xs font-bold tracking-eyebrow uppercase',
        align === 'center' && 'justify-center text-center',
        tones[tone],
        className,
      )}
    >
      {showRule ? <span aria-hidden className="h-px w-8 shrink-0 bg-red" /> : null}
      {children}
      {showRule && align === 'center' ? (
        <span aria-hidden className="h-px w-8 shrink-0 bg-red" />
      ) : null}
    </Tag>
  );
}
