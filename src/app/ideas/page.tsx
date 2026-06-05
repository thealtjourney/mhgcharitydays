import { redirect } from 'next/navigation';
import {
  Lightbulb,
  BellRing,
  Mail,
  Repeat,
  CalendarPlus,
  Trophy,
  Sparkles,
  Smartphone,
  Wand2,
} from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { CategoryIcon, categoryLabel } from '@/components/category-icon';
import { getCurrentUser } from '@/lib/auth';
import { CATEGORIES } from '@/lib/types';

// A simple holding page for future feature ideas. No backend — this is a place
// to park concepts for discussion, not built functionality.

type Stage = 'Idea' | 'Exploring' | 'Planned';

const STAGE_BADGE: Record<Stage, BadgeProps['variant']> = {
  Idea: 'neutral',
  Exploring: 'amber',
  Planned: 'blue',
};

interface IdeaCard {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  stage: Stage;
  body: string;
}

const IDEAS: IdeaCard[] = [
  {
    icon: Mail,
    title: 'Email & Teams notifications',
    stage: 'Planned',
    body: 'Today every notification is in-app only (the bell). In production, mirror the important ones to email and Microsoft Teams via Microsoft Graph, so people who are not in the app still hear about offers and approvals.',
  },
  {
    icon: Repeat,
    title: 'Recurring listings',
    stage: 'Idea',
    body: 'Let requesters set a listing to repeat — a weekly litter pick or a monthly garden tidy — instead of re-creating it each time. Helpers could opt in to the whole series.',
  },
  {
    icon: CalendarPlus,
    title: 'Add to my calendar',
    stage: 'Idea',
    body: 'One click to drop a confirmed charity day into Outlook, with the location, time and a link back to the listing — so it is blocked out like any other commitment.',
  },
  {
    icon: Trophy,
    title: 'Team & directorate challenges',
    stage: 'Idea',
    body: 'Lightweight, opt-in friendly challenges between directorates on hours delivered, with a seasonal target. Kept gentle and celebratory rather than competitive — worth a discussion before building.',
  },
  {
    icon: Sparkles,
    title: 'Impact stories wall',
    stage: 'Idea',
    body: 'After a project completes, collect a short note and a photo from the team and show them on a public "what we did" wall — great for ELT updates and for inspiring the next round of listings.',
  },
  {
    icon: Smartphone,
    title: 'Mobile push notifications',
    stage: 'Idea',
    body: 'Most staff will use this on a phone. Native-style push for the time-sensitive moments — a 48-hour reminder, an approval needed — so they do not have to be in the app to catch them.',
  },
];

export default function IdeasPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-warmth-100 text-warmth-700">
            <Lightbulb className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Ideas &amp; roadmap</h1>
            <p className="text-sm text-muted-foreground">
              A holding place for features we are considering. Nothing here is built yet — it is for
              discussion and prioritisation.
            </p>
          </div>
        </div>

        {/* ── Headline idea: interest-based alerts ───────────────────────── */}
        <Card className="mt-8 overflow-hidden border-warmth-200/70 shadow-lift">
          <div className="border-b border-warmth-100 bg-warmth-50/60 px-6 py-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-warmth-600 text-white shadow-soft">
                <BellRing className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-semibold tracking-tight">Alerts for things you care about</h2>
              <Badge variant="amber">Exploring</Badge>
            </div>
          </div>
          <CardContent className="space-y-4 px-6 py-5 text-sm leading-relaxed text-foreground/80">
            <p>
              When you first sign in, you tell us the kinds of help you are interested in — gardening,
              digital help, decorating, and so on. From then on, whenever a colleague posts a new
              listing in one of those categories, you get an alert. No more checking the board on the
              off-chance something near you has come up.
            </p>
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Pick what you want to hear about
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/80"
                  >
                    <CategoryIcon category={c} className="h-3.5 w-3.5 text-warmth-600" />
                    {categoryLabel(c)}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Mock-up only — selecting these does nothing yet.
              </p>
            </div>
            <p className="text-foreground/70">
              <span className="font-medium text-foreground">How it fits in:</span> this builds directly
              on the notification bell we already have. Today notifications only fire for things
              involving you personally (an offer on your listing, an approval you need to give). This
              would add a new trigger — a brand-new listing in a category you follow — and could go to
              the bell now, and to email or Teams once those channels exist.
            </p>
          </CardContent>
        </Card>

        {/* ── Other ideas ───────────────────────────────────────────────── */}
        <h3 className="mt-10 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          More ideas on the pile
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {IDEAS.map((idea) => (
            <Card key={idea.title} className="shadow-soft transition-shadow hover:shadow-lift">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground/70">
                    <idea.icon className="h-4 w-4" />
                  </span>
                  <Badge variant={STAGE_BADGE[idea.stage]}>{idea.stage}</Badge>
                </div>
                <h4 className="font-semibold tracking-tight">{idea.title}</h4>
                <p className="text-sm leading-relaxed text-foreground/70">{idea.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Suggest an idea (decorative) ──────────────────────────────── */}
        <Card className="mt-10 border-dashed">
          <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                <Wand2 className="h-4 w-4" />
              </span>
              <div>
                <h4 className="font-semibold tracking-tight">Got an idea?</h4>
                <p className="text-sm text-muted-foreground">
                  A proper "suggest a feature" box would live here — for now, jot ideas down wherever
                  the team is collecting them.
                </p>
              </div>
            </div>
            <span className="inline-flex h-9 shrink-0 cursor-not-allowed items-center rounded-full bg-muted px-4 text-sm font-medium text-muted-foreground">
              Coming soon
            </span>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
