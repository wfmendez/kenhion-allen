import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from './icon';

/** Estado vacío en tarjeta: icono dorado, título, texto y una acción opcional. */
export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon: IconName;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-5 rounded-card border border-line bg-surface px-6 py-16 text-center sm:py-20',
        className,
      )}
    >
      <Icon name={icon} size={44} className="text-gold" />
      <p className="font-display text-lg font-bold">{title}</p>
      {children ? <p className="max-w-md text-fg-muted">{children}</p> : null}
      {action}
    </div>
  );
}
