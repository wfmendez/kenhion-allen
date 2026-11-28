'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';
import { SizeGuideTable } from './size-guide-table';

export function SizeGuideButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 text-xs font-medium whitespace-nowrap text-gold underline-offset-4 hover:underline',
          className,
        )}
      >
        <Icon name="ruler" size={16} /> Guía de tallas
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Guía de tallas (cm)"
        placement="sheet"
      >
        <SizeGuideTable />
      </Modal>
    </>
  );
}
