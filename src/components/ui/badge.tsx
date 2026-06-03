import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-none transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-warmth-100 text-warmth-800',
        secondary: 'border-transparent bg-muted text-foreground/80',
        outline: 'border-border bg-card text-foreground/80',
        sage: 'border-transparent bg-sage-100 text-sage-800',
        blue: 'border-transparent bg-sky-100 text-sky-800',
        emerald: 'border-transparent bg-emerald-100 text-emerald-800',
        amber: 'border-transparent bg-amber-100 text-amber-900',
        neutral: 'border-transparent bg-neutral-200 text-neutral-700',
        rose: 'border-transparent bg-rose-100 text-rose-800',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

// Helpers for the two main domain enums — keeps colour logic in one place.
import type { ListingStatus, OfferStatus } from '@/lib/types';

export function listingStatusBadge(status: ListingStatus): {
  variant: BadgeProps['variant'];
  label: string;
} {
  switch (status) {
    case 'Open':
      return { variant: 'sage', label: 'Open' };
    case 'Filled':
      return { variant: 'default', label: 'Filled' };
    case 'In Progress':
      return { variant: 'blue', label: 'In progress' };
    case 'Completed':
      return { variant: 'emerald', label: 'Completed' };
    case 'Cancelled':
      return { variant: 'neutral', label: 'Cancelled' };
  }
}

export function offerStatusBadge(status: OfferStatus): {
  variant: BadgeProps['variant'];
  label: string;
} {
  switch (status) {
    case 'pending_requester':
      return { variant: 'amber', label: 'Awaiting requester' };
    case 'awaiting_manager':
      return { variant: 'amber', label: 'Awaiting manager' };
    case 'approved':
      return { variant: 'sage', label: 'Approved' };
    case 'auto_approved':
      return { variant: 'sage', label: 'Auto-approved' };
    case 'declined_requester':
      return { variant: 'rose', label: 'Declined' };
    case 'declined_manager':
      return { variant: 'rose', label: 'Declined by manager' };
    case 'withdrawn':
      return { variant: 'neutral', label: 'Withdrawn' };
    case 'confirmed_helper':
      return { variant: 'blue', label: 'Helper confirmed' };
    case 'confirmed_requester':
      return { variant: 'blue', label: 'Requester confirmed' };
    case 'completed':
      return { variant: 'emerald', label: 'Completed' };
  }
}

export { Badge, badgeVariants };
