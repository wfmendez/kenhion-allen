import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'gold' | 'red' | 'neutral' | 'success';

const tones: Record<BadgeTone, string> = {
  gold: 'bg-ink text-gold-light ring-1 ring-gold/40 ring-inset',
  red: 'bg-red text-on-accent',
  neutral: 'border border-line bg-surface-raised text-fg-muted',
  success: 'border border-success/40 bg-success/10 text-success',
};

export function Badge({
  tone = 'gold',
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 font-display text-2xs font-bold tracking-label uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
