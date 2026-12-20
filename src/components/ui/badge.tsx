// Fecha y hora: 2026-12-19 15:52:00-04:00
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight whitespace-nowrap',
  {
    variants: {
      variant: {
        confirmed: 'bg-olive-700 text-white',
        pending: 'bg-gold-500 text-white',
        completed: 'bg-olive-900 text-ivory',
        olive: 'bg-olive-900 text-ivory',
        in_progress: 'bg-gold-700 text-white',
        cancelled: 'bg-red-100 text-red-800 border border-red-200',
        admin: 'bg-gold-100 text-gold-700 border border-gold-500/40',
        neutral: 'bg-cream text-olive-900 border border-gold-500/35',
        outline: 'border border-gold-500/50 text-olive-900',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
