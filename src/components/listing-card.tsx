import Link from 'next/link';
import Image from 'next/image';
import { MapPin, CalendarDays, Users, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge, listingStatusBadge } from '@/components/ui/badge';
import { CategoryIcon, categoryLabel } from '@/components/category-icon';
import { formatDate } from '@/lib/time';
import { formatHours } from '@/lib/utils';
import type { Listing } from '@/lib/types';
import { helpersRemaining } from '@/lib/queries';

export function ListingCard({ listing }: { listing: Listing }) {
  const remaining = helpersRemaining(listing.id);
  const status = listingStatusBadge(listing.status);
  return (
    <Link href={`/listings/${listing.id}`} className="group block focus:outline-none">
      <Card className="overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-within:shadow-lift">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-warmth-50">
          {listing.photo_url ? (
            // Use plain img so we don't need to whitelist every photo host.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={listing.photo_url}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-warmth-100 to-sage-100">
              <CategoryIcon category={listing.category} className="h-12 w-12 text-warmth-700/80" />
            </div>
          )}
          <div className="absolute right-3 top-3">
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
            <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
            <span>{categoryLabel(listing.category)}</span>
          </div>
          <h3 className="text-base font-semibold leading-snug tracking-tight text-foreground group-hover:text-warmth-800">
            {listing.title}
          </h3>
          <div className="space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>{formatDate(listing.date)}</span>
              <span className="text-muted-foreground/60">·</span>
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{formatHours(listing.duration_hours)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground/80">
              <Users className="h-3.5 w-3.5" />
              {listing.status === 'Open' ? (
                <span>
                  {remaining} of {listing.helpers_needed} {listing.helpers_needed === 1 ? 'spot' : 'spots'} open
                </span>
              ) : (
                <span>
                  {listing.helpers_needed} {listing.helpers_needed === 1 ? 'helper' : 'helpers'}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
