'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@/lib/utils';

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image ref={ref} className={cn('aspect-square h-full w-full', className)} {...props} />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex h-full w-full items-center justify-center rounded-full bg-warmth-100 text-warmth-800 text-sm font-semibold',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

// Generate initials + a stable hue per seed.
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join('');
}

// Pleasant deterministic colour palette.
const PALETTE = [
  { bg: 'bg-warmth-100', fg: 'text-warmth-800' },
  { bg: 'bg-sage-100', fg: 'text-sage-800' },
  { bg: 'bg-sky-100', fg: 'text-sky-800' },
  { bg: 'bg-amber-100', fg: 'text-amber-900' },
  { bg: 'bg-emerald-100', fg: 'text-emerald-800' },
  { bg: 'bg-rose-100', fg: 'text-rose-800' },
  { bg: 'bg-violet-100', fg: 'text-violet-800' },
  { bg: 'bg-cyan-100', fg: 'text-cyan-900' },
];

export function avatarColours(seed: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length]!;
}

export interface PersonAvatarProps extends React.ComponentPropsWithoutRef<typeof Avatar> {
  name: string;
  seed?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

export function PersonAvatar({ name, seed, size = 'md', className, ...rest }: PersonAvatarProps) {
  const colours = avatarColours(seed ?? name);
  return (
    <Avatar className={cn(SIZES[size], className)} {...rest}>
      <AvatarFallback className={cn(colours.bg, colours.fg)}>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export { Avatar, AvatarImage, AvatarFallback };
