'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, HandHeart, CalendarCheck, Hourglass, Ban, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, offerStatusBadge } from '@/components/ui/badge';
import type { Approval, Listing, Offer } from '@/lib/types';

async function post(url: string) {
  const res = await fetch(url, { method: 'POST' });
  if (!res.ok) {
    const text = await res.text();
    alert(text || 'Something went wrong.');
    return false;
  }
  return true;
}

function MainAction({
  listing,
  myOffer,
  approval,
  isRequester,
  remaining,
  past,
  within48h,
}: {
  listing: Listing;
  myOffer: Offer | null;
  approval: Approval | null;
  isRequester: boolean;
  remaining: number;
  past: boolean;
  within48h: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function run(fn: () => Promise<boolean>) {
    setPending(true);
    const ok = await fn();
    setPending(false);
    if (ok) router.refresh();
  }

  if (isRequester) {
    return (
      <div className="rounded-lg bg-sage-50 px-4 py-3 text-sm text-sage-900">
        <p className="font-medium">You're the requester</p>
        <p className="mt-0.5 text-xs">
          Manage offers below as colleagues sign up.
        </p>
      </div>
    );
  }

  // No offer yet, and listing is open
  if (!myOffer) {
    if (listing.status !== 'Open' || remaining === 0) {
      return (
        <div className="rounded-lg bg-muted px-4 py-3 text-sm">
          <p className="font-medium">Not taking offers right now.</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            This listing is {listing.status.toLowerCase()}.
          </p>
        </div>
      );
    }
    return (
      <Button
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={() => run(() => post(`/api/listings/${listing.id}/offer`))}
      >
        <HandHeart className="h-4 w-4" />
        Offer to help
      </Button>
    );
  }

  // Has an offer — show its state + relevant actions
  const sb = offerStatusBadge(myOffer.status);

  // Confirm flow if past date and offer is approved
  const canConfirm =
    past &&
    ['approved', 'auto_approved', 'confirmed_helper', 'confirmed_requester'].includes(myOffer.status) &&
    myOffer.helper_confirmed_at == null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg border border-border/70 bg-card px-3 py-2">
        <p className="text-sm font-medium">Your offer</p>
        <Badge variant={sb.variant}>{sb.label}</Badge>
      </div>

      {myOffer.status === 'awaiting_manager' && (
        <ApprovalStatus approval={approval} />
      )}
      {(myOffer.status === 'approved' || myOffer.status === 'auto_approved') && (
        <ApprovalStatus approval={approval} />
      )}

      {canConfirm && (
        <Button
          size="lg"
          variant="sage"
          className="w-full"
          disabled={pending}
          onClick={() => run(() => post(`/api/offers/${myOffer.id}/confirm`))}
        >
          <CalendarCheck className="h-4 w-4" /> Confirm it happened
        </Button>
      )}

      {/* Withdraw rules: not past, not within 48h, and not already declined/withdrawn/completed */}
      {!past &&
        !within48h &&
        !['withdrawn', 'declined_manager', 'declined_requester', 'completed'].includes(
          myOffer.status
        ) && (
          <Button
            variant="outline"
            className="w-full"
            disabled={pending}
            onClick={() => run(() => post(`/api/offers/${myOffer.id}/withdraw`))}
          >
            <Ban className="h-4 w-4" /> Withdraw offer
          </Button>
        )}
    </div>
  );
}

function ApprovalStatus({ approval }: { approval: Approval | null }) {
  if (!approval) return null;
  if (approval.status === 'pending') {
    return (
      <div className="rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
        <p className="flex items-center gap-1.5 font-medium">
          <Hourglass className="h-3.5 w-3.5" /> Awaiting manager approval
        </p>
        <p className="mt-0.5">Auto-approves after 10 working days.</p>
      </div>
    );
  }
  if (approval.status === 'auto_approved') {
    return (
      <div className="rounded-lg bg-sage-50 px-3 py-2.5 text-xs text-sage-900">
        <p className="flex items-center gap-1.5 font-medium">
          <ShieldCheck className="h-3.5 w-3.5" /> Auto-approved
        </p>
        <p className="mt-0.5">No manager response within 10 working days.</p>
      </div>
    );
  }
  if (approval.status === 'approved') {
    return (
      <div className="rounded-lg bg-sage-50 px-3 py-2.5 text-xs text-sage-900">
        <p className="flex items-center gap-1.5 font-medium">
          <ShieldCheck className="h-3.5 w-3.5" /> Approved by manager
        </p>
      </div>
    );
  }
  if (approval.status === 'declined') {
    return (
      <div className="rounded-lg bg-rose-50 px-3 py-2.5 text-xs text-rose-900">
        <p className="font-medium">Declined by manager</p>
        {approval.notes && <p className="mt-0.5">{approval.notes}</p>}
      </div>
    );
  }
  return null;
}

function AcceptDecline({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function call(action: 'accept' | 'decline') {
    setPending(true);
    const ok = await post(`/api/offers/${offerId}/${action}`);
    setPending(false);
    if (ok) router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="sage"
        disabled={pending}
        onClick={() => call('accept')}
      >
        <Check className="h-4 w-4" /> Accept
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => call('decline')}
      >
        <X className="h-4 w-4" /> Decline
      </Button>
    </div>
  );
}

function ConfirmButton({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function call() {
    setPending(true);
    const ok = await post(`/api/offers/${offerId}/confirm`);
    setPending(false);
    if (ok) router.refresh();
  }

  return (
    <Button size="sm" variant="sage" disabled={pending} onClick={call}>
      <CalendarCheck className="h-4 w-4" /> Confirm it happened
    </Button>
  );
}

export const ListingActions = { MainAction, AcceptDecline, ConfirmButton };
