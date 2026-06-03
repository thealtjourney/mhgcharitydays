import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Download, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge, listingStatusBadge } from '@/components/ui/badge';
import { getCurrentUser, getUser } from '@/lib/auth';
import {
  activityHeatmap,
  allListingsAdmin,
  completedListingsCount,
  hoursByCategory,
  hoursByDirectorate,
  stalledApprovals,
  totalCommittedHours,
  totalDeliveredHours,
} from '@/lib/queries';
import { financialYearBounds, workingDaysBetween, formatDate } from '@/lib/time';
import { formatHours, pct } from '@/lib/utils';
import { ProgressBar } from '@/components/progress-bar';
import { ActivityHeatmap } from './activity-heatmap';
import { CategoriesChart, DirectoratesChart } from './charts';
import { OverrideButton } from './override-button';
import { runAutoApprovals } from '@/lib/auto-approve';
import { ANNUAL_POTENTIAL } from '@/lib/constants';

export default function AdminPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  if (user.is_admin !== 1) redirect('/dashboard');
  runAutoApprovals();

  const delivered = totalDeliveredHours();
  const committed = totalCommittedHours();
  const completed = completedListingsCount();
  const fy = financialYearBounds();
  const cats = hoursByCategory();
  const dirs = hoursByDirectorate();
  const heat = activityHeatmap();
  const stalled = stalledApprovals();
  const allListings = allListingsAdmin();
  const now = new Date();

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-warmth-700">FY {fy.label} · Admin view</p>
            <h1 className="text-3xl font-semibold tracking-tight">People & Culture insights</h1>
            <p className="text-muted-foreground">
              The whole picture: hours, categories, directorates, and what's stalled.
            </p>
          </div>
          <Button asChild>
            <a href="/api/admin/export">
              <Download className="h-4 w-4" /> Export CSV
            </a>
          </Button>
        </div>

        <Tabs defaultValue="overview" className="mt-8">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="directorates">Directorates</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="stalled">Stalled approvals</TabsTrigger>
            <TabsTrigger value="listings">All listings</TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview">
            <div className="grid gap-5 md:grid-cols-3">
              <BigStat
                label="Hours delivered"
                value={String(delivered)}
                desc="Confirmed by both sides"
              />
              <BigStat label="Hours committed" value={String(committed)} desc="Approved & on the calendar" />
              <BigStat label="Listings completed" value={String(completed)} desc="This financial year" />
            </div>

            <Card className="mt-5">
              <CardContent className="space-y-3 p-7">
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-medium">Against annual potential</p>
                  <p className="text-sm font-semibold text-warmth-800">
                    {pct(delivered, ANNUAL_POTENTIAL)}%
                  </p>
                </div>
                <ProgressBar value={delivered} max={ANNUAL_POTENTIAL} />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  If every Mereside colleague used both charity days, we'd contribute{' '}
                  {ANNUAL_POTENTIAL.toLocaleString()} hours each year. We've delivered{' '}
                  {formatHours(delivered)} so far.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories */}
          <TabsContent value="categories">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hours delivered by category</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoriesChart data={cats} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Directorates */}
          <TabsContent value="directorates">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hours delivered by directorate</CardTitle>
              </CardHeader>
              <CardContent>
                <DirectoratesChart data={dirs} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity */}
          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Activity heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <ActivityHeatmap data={heat} fyStart={fy.start.toISOString().slice(0, 10)} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Stalled approvals */}
          <TabsContent value="stalled">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Stalled approvals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stalled.length === 0 ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-sage-600" /> Nothing pending right now.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {stalled.map((s) => {
                      const days = workingDaysBetween(new Date(s.requested_at), now);
                      const severe = days >= 10;
                      return (
                        <li
                          key={s.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 ${
                            severe ? 'border-rose-200 bg-rose-50' : days >= 5 ? 'border-amber-200 bg-amber-50' : 'border-border/60 bg-card'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium">
                              {s.helper_name} → {s.listing_title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Manager: {s.manager_name} · Pending {days} working{' '}
                              {days === 1 ? 'day' : 'days'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {severe && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                                <AlertTriangle className="h-3 w-3" /> Overdue
                              </span>
                            )}
                            <OverrideButton approvalId={s.id} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All listings */}
          <TabsContent value="listings">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">All listings ({allListings.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border/60">
                  {allListings.map((l) => {
                    const sb = listingStatusBadge(l.status);
                    const requester = getUser(l.requester_id);
                    return (
                      <li key={l.id} className="py-3">
                        <Link
                          href={`/listings/${l.id}`}
                          className="flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{l.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(l.date)} · {l.location}
                              {requester ? ` · ${requester.name}` : ''}
                            </p>
                          </div>
                          <Badge variant={sb.variant}>{sb.label}</Badge>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}

function BigStat({ label, value, desc }: { label: string; value: string; desc: string }) {
  return (
    <Card>
      <CardContent className="p-7">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-2 text-4xl font-semibold tracking-tight text-warmth-800">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}
