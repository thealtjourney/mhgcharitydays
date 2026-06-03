import {
  Hammer,
  Leaf,
  Trash2,
  Sparkles,
  PaintRoller,
  Laptop,
  PartyPopper,
  HandHeart,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '@/lib/types';

const ICONS: Record<Category, LucideIcon> = {
  'furniture build': Hammer,
  gardening: Leaf,
  'litter pick': Trash2,
  'estate tidy': Sparkles,
  decorating: PaintRoller,
  'digital help': Laptop,
  'event support': PartyPopper,
  other: HandHeart,
};

export function CategoryIcon({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  const Icon = ICONS[category] ?? HandHeart;
  return <Icon className={className} />;
}

export function categoryLabel(c: Category): string {
  return c.charAt(0).toUpperCase() + c.slice(1);
}
