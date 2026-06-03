import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  ArrowLeft,
  ShieldCheck,
  ShieldQuestion,
  Sparkles,
} from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, listingStatusBadge, offerStatusBadge } from '@/components/ui/badge';
import { PersonAvatar } from '@/components/ui/avatar';
import { CategoryIcon, categoryLabel } from '@/components/category-icon';
import { Separator } from '@/components/ui/separator';
import { getCurrentUser, getUser } from '@/lib/auth';
import { getListing, listingOffers, helpersRemaining, approvalForOffer } from '@/lib/queries';
import { formatLongDate, hoursUntil, isPast } from '@/lib/time';
import { runAutoApprovals } from '@/lib/auto-approve';
import { ListingActions } from './actions';

export default function ListingDetailPage({ params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  runAutoApprovals();

  const listing = getListing(params.id);
  if (!listing) notFound();

  const requester = getUser(listing.requester_id)!;
  const offers = listingOffers(listing.id);
  const myOffer = offers.find((o) => o.helper_id === user.id);
  const isRequester = user.id === listing.requester_id;
  const remaining = helpersRemaining(listing.id);
  const status = listingStatusBadge(listing.status);
  const past = isPast(listing.date);
  const within48h = !past && hoursUntil(listing.date) <= 48;

  // Accepted/approved helpers (anything past pending_requester and not declined/withdrawn)
  const acceptedOffers = offers.filter((o) =>
    [
      'awaiting_manager',
      'approved',
      'auto_approved',
      'confirmed_helper',
      'confirmed_requester',
      'completed',
    ].includes(o.status)
  );

  // Pending offers (waiting on the requester)
  const pendingOffers = offers.filter((o) => o.status === 'pending_requester');

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-5xl px-6 py-8">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to listings
        </Link>

        {/* Hero */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft">
          <div className="relative aspect-[21/9] w-full overflow-hidden bg-warmth-50">
            {listing.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={listing.photo_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-warmth-100 to-sage-100">
                <CategoryIcon category={listing.category} className="h-16 w-16 text-warmth-700/80" />
              </div>
            )}
            <div className="absolute right-4 top-4 flex gap-2">
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
          </div>
          <div className="space-y-6 p-7 md:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
                {categoryLabel(listing.category)}
              </span>
              <span>·</span>
              <span>
                {listing.duration_hours === 7 ? 'Full day · 7 hours' : 'Half day · 3.5 hours'}
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{listing.title}</h1>

            <div className="grid gap-4 sm:grid-cols-3">
              <Meta icon={<CalendarDays className="h-4 w-4" />} label="Date">
                {formatLongDate(listing.date)}
              </Meta>
              <Meta icon={<MapPin className="h-4 w-4" />} label="Location">
                {listing.location}
                {listing.postcode ? (
                  <span className="block text-xs text-muted-foreground">{listing.postcode}</span>
                ) : null}
              </Meta>
              <Meta icon={<Users className="h-4 w-4" />} label="Helpers">
                {listing.status === 'Open' ? (
                  <>
                    <span className="font-semibold">{remaining}</span> of {listing.helpers_needed}{' '}
                    {listing.helpers_needed === 1 ? 'spot' : 'spots'} open
                  </>
                ) : (
                  <>
                    {acceptedOffers.length} of {listing.helpers_needed} confirmed
                  </>
                )}
              </Meta>
            </div>
          </div>
        </div>

        {/* Body grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left column */}
          <div className="space-y-6">
            <Card>
              <CardContent className="space-y-4 p-7">
                <h2 className="text-base font-semibold">About this project</h2>
                <p className="whitespace-pre-line leading-relaxed text-foreground/90">
                  {listing.description}
                </p>
                <Separator />
                <div className="flex items-center gap-3">
                  <PersonAvatar name={requester.name} seed={requester.avatar_seed} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{requester.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {requester.job_title} · {requester.directorate}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {acceptedOffers.length > 0 && (
              <Card>
                <CardContent className="space-y-4 p-7">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold">Helpers on board</h2>
                    <span className="text-xs text-muted-foreground">
                      {acceptedOffers.length} of {listing.helpers_needed}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {acceptedOffers.map((o) => {
                      const sb = offerStatusBadge(o.status);
                      const needsRequesterConfirm =
                        isRequester &&
                        past &&
                        ['approved', 'auto_approved', 'confirmed_helper'].includes(o.status) &&
                        !o.requester_confirmed_at;
                      return (
                        <li
                          key={o.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-card px-3 py-2"
                        >
                          <div className="flex items-center gap-3">
                            <PersonAvatar
                              name={o.helper.name}
                              seed={o.helper.avatar_seed}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{o.helper.name}</p>
                              <p className="text-xs text-muted-foreground">{o.helper.job_title}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={sb.variant}>{sb.label}</Badge>
                            {needsRequesterConfirm && (
                              <ListingActions.ConfirmButton offerId={o.id} />
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            )}

            {isRequester && pendingOffers.length > 0 && (
              <Card>
                <CardContent className="space-y-4 p-7">
                  <h2 className="text-base font-semibold">
                    Offers awaiting your response
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      ({pendingOffers.length})
                    </span>
                  </h2>
                  <ul className="space-y-3">
                    {pendingOffers.map((o) => (
                      <li
                        key={o.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2"
                      >
                        <div className="flex items-center gap-3">
                          <PersonAvatar
                            name={o.helper.name}
                            seed={o.helper.avatar_seed}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-medium">{o.helper.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {o.helper.job_title} · {o.helper.directorate}
                            </p>
                          </div>
                        </div>
                        <ListingActions.AcceptDecline offerId={o.id} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right column — actions */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Card className="border-warmth-200/80">
              <CardContent className="space-y-5 p-6">
                {past ? (
                  <Banner
                    icon={<Sparkles className="h-4 w-4" />}
                    title="This date has passed"
                    tone="emerald"
                  >
                    {listing.status === 'Completed'
                      ? 'Hours have been counted.'
                      : 'Please confirm it went ahead so we can count the hours.'}
                  </Banner>
                ) : within48h ? (
                  <Banner
                    icon={<Clock className="h-4 w-4" />}
                    title="Coming up soon"
                    tone="amber"
                  >
                    Less than 48 hours to go — offers can no longer be withdrawn.
                  </Banner>
                ) : (
                  <div className="rounded-lg bg-warmth-50 px-4 py-3 text-sm">
                    <p className="font-medium text-warmth-800">
                      {Math.ceil(hoursUntil(listing.date) / 24)} days to go
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Helpers can withdraw up to 48h before the date.
                    </p>
                  </div>
                )}

                <ListingActions.MainAction
                  listing={listing}
                  myOffer={myOffer ?? null}
                  approval={myOffer ? approvalForOffer(myOffer.id) : null}
                  isRequester={isRequester}
                  remaining={remaining}
                  past={past}
                  within48h={within48h}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-3 p-6">
                <h3 className="text-sm font-semibold">How it works</h3>
                <Step
                  icon={<Users className="h-3.5 w-3.5" />}
                  label="Offer to help"
                  desc="The requester reviews and accepts or declines."
                />
                <Step
                  icon={<ShieldQuestion className="h-3.5 w-3.5" />}
                  label="Manager approval"
                  desc="Your line manager has 10 working days to approve, then it auto-approves."
                />
                <Step
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  label="Confirm it happened"
                  desc="On the day, both sides confirm and the hours count."
                />
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </>
  );
}

function Meta({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-card p-4">
      <p className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <span className="text-warmth-700">{icon}</span>
        {label}
      </p>
      <div className="mt-1.5 text-sm font-medium leading-snug">{children}</div>
    </div>
  );
}

function Step({
  icon,
  label,
  desc,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 text-xs">
      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-warmth-100 text-warmth-700">
        {icon}
      </span>
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function Banner({
  icon,
  title,
  children,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  tone: 'amber' | 'emerald' | 'sage';
}) {
  const tones: Record<typeof tone, string> = {
    amber: 'bg-amber-50 text-amber-900 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    sage: 'bg-sage-50 text-sage-900 border-sage-200',
  };
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}>
      <p className="flex items-center gap-2 font-semibold">
        {icon}
        {title}
      </p>
      <p className="mt-0.5 text-xs">{children}</p>
    </div>
  );
}

