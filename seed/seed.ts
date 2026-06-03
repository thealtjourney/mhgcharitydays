/**
 * Seed script for the Charity Days Swap Shop prototype.
 *
 * Run with `npm run seed` (or automatically via `npm run dev`).
 *
 * - Drops the DB if it exists (clean reseed every dev start).
 * - Creates the schema.
 * - Inserts users from seed/seed-users.json.
 * - Inserts ~12 listings in mixed states with realistic dates and photos.
 * - Inserts offers, approvals, and notifications that hang together so the
 *   dashboards look "alive" the moment the app opens.
 */

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { addDays, formatISO, subDays, subWeeks } from 'date-fns';
import { SCHEMA_SQL } from '../src/lib/schema';
import type {
  Category,
  ListingStatus,
  NotificationKind,
  OfferStatus,
} from '../src/lib/types';

const DB_PATH = path.join(process.cwd(), 'data.db');
const SEED_USERS = path.join(process.cwd(), 'seed', 'seed-users.json');

// Reseed cleanly each time. The data fits comfortably in memory.
if (fs.existsSync(DB_PATH)) fs.rmSync(DB_PATH);

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(SCHEMA_SQL);

// ── helpers ──────────────────────────────────────────────────────────────────

const TODAY = new Date('2026-05-22T09:00:00Z'); // pinned so the demo always looks the same
const iso = (d: Date) => formatISO(d, { representation: 'date' });
const isoT = (d: Date) => d.toISOString();
const daysFromNow = (n: number) => addDays(TODAY, n);

const PHOTOS: Record<string, string> = {
  gardening:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80',
  litter:
    'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80',
  decorating:
    'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80',
  furniture:
    'https://images.unsplash.com/photo-1581090700227-1e37b190418e?auto=format&fit=crop&w=1200&q=80',
  community:
    'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80',
  event:
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
  tidy:
    'https://images.unsplash.com/photo-1542621334-a254cf47733d?auto=format&fit=crop&w=1200&q=80',
  walking:
    'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80',
  digital:
    'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80',
};

// ── users ────────────────────────────────────────────────────────────────────

interface SeedUser {
  id: string;
  name: string;
  email: string;
  job_title: string;
  directorate: string;
  manager_id: string | null;
  is_admin: 0 | 1;
}

const users: SeedUser[] = JSON.parse(fs.readFileSync(SEED_USERS, 'utf-8'));

const insertUser = db.prepare(
  `INSERT INTO users (id, name, email, job_title, directorate, manager_id, is_admin, avatar_seed)
   VALUES (@id, @name, @email, @job_title, @directorate, @manager_id, @is_admin, @avatar_seed)`
);

db.transaction(() => {
  for (const u of users) {
    insertUser.run({ ...u, avatar_seed: u.name });
  }
})();

// ── listings, offers, approvals, notifications ───────────────────────────────

interface SeedListing {
  id: string;
  requester_id: string;
  title: string;
  description: string;
  location: string;
  postcode: string | null;
  date: string;
  helpers_needed: number;
  duration_hours: number;
  category: Category;
  photo_url: string | null;
  status: ListingStatus;
  created_at: string;
  offers: SeedOffer[];
}

interface SeedOffer {
  id: string;
  helper_id: string;
  status: OfferStatus;
  hours: number;
  created_at: string;
  decided_at?: string;
  helper_confirmed_at?: string;
  requester_confirmed_at?: string;
  approval?: {
    id: string;
    status: 'pending' | 'approved' | 'declined' | 'auto_approved';
    requested_at: string;
    decided_at?: string;
    notes?: string;
  };
}

const FULL_DAY = 7;
const HALF_DAY = 3.5;

const listings: SeedListing[] = [
  // ── OPEN ──────────────────────────────────────────────────────────────────
  {
    id: 'l_paint',
    requester_id: 'u_aisha',
    title: 'Repaint the Riverside community room',
    description:
      "Our community room at Riverside Court is looking tired and the tenants' association have asked if we can give it a refresh. Two coats of magnolia, replace the curtain rail, and a deep clean of the floor. Materials provided by the estate budget. Cup of tea provided by the residents.",
    location: 'Riverside Court, Leicester',
    postcode: 'LE5 3GH',
    date: iso(daysFromNow(14)),
    helpers_needed: 2,
    duration_hours: FULL_DAY,
    category: 'decorating',
    photo_url: PHOTOS.decorating,
    status: 'Open',
    created_at: isoT(subDays(TODAY, 2)),
    offers: [],
  },
  {
    id: 'l_litter1',
    requester_id: 'u_ben',
    title: 'Hawthorn Court estate-wide litter pick',
    description:
      'Spring clean of the green space around Hawthorn Court. The flats look out onto the green and tenants have been raising it as an eyesore. Litter pickers, hi-vis and bin bags provided. Bring sturdy shoes.',
    location: 'Hawthorn Court, Nottingham',
    postcode: 'NG7 2AB',
    date: iso(daysFromNow(10)),
    helpers_needed: 6,
    duration_hours: HALF_DAY,
    category: 'litter pick',
    photo_url: PHOTOS.litter,
    status: 'Open',
    created_at: isoT(subDays(TODAY, 4)),
    offers: [
      {
        id: 'o_litter1_a',
        helper_id: 'u_chloe',
        status: 'pending_requester',
        hours: HALF_DAY,
        created_at: isoT(subDays(TODAY, 1)),
      },
      {
        id: 'o_litter1_b',
        helper_id: 'u_kemi',
        status: 'pending_requester',
        hours: HALF_DAY,
        created_at: isoT(subDays(TODAY, 1)),
      },
    ],
  },
  {
    id: 'l_furniture',
    requester_id: 'u_tom',
    title: 'IKEA flat-pack for two new tenancies',
    description:
      "We have two families moving into Beech Avenue next week. They've been allocated a starter pack of furniture (beds, a sofa, a small table, wardrobe) — we need helpers to assemble it before move-in day so the homes are ready.",
    location: 'Beech Avenue, Derby',
    postcode: 'DE21 4JQ',
    date: iso(daysFromNow(5)),
    helpers_needed: 4,
    duration_hours: FULL_DAY,
    category: 'furniture build',
    photo_url: PHOTOS.furniture,
    status: 'Open',
    created_at: isoT(subDays(TODAY, 3)),
    offers: [
      {
        id: 'o_furniture_a',
        helper_id: 'u_sara',
        status: 'pending_requester',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 2)),
      },
    ],
  },
  {
    id: 'l_digital',
    requester_id: 'u_lauren',
    title: 'Digital skills drop-in for older tenants',
    description:
      "We're running a 'getting online' session at the Maple Grove sheltered scheme — helping residents set up their NHS app, sort out their email, video-call their grandkids. We need patient helpers with decent tech skills. Tea and biscuits provided.",
    location: 'Maple Grove Sheltered Scheme, Northampton',
    postcode: 'NN3 6BL',
    date: iso(daysFromNow(21)),
    helpers_needed: 3,
    duration_hours: HALF_DAY,
    category: 'digital help',
    photo_url: PHOTOS.digital,
    status: 'Open',
    created_at: isoT(subDays(TODAY, 7)),
    offers: [
      {
        id: 'o_digital_a',
        helper_id: 'u_nadia',
        status: 'awaiting_manager',
        hours: HALF_DAY,
        created_at: isoT(subDays(TODAY, 4)),
        decided_at: isoT(subDays(TODAY, 3)),
        approval: {
          id: 'a_digital_a',
          status: 'pending',
          requested_at: isoT(subDays(TODAY, 3)),
        },
      },
    ],
  },

  // ── FILLED ────────────────────────────────────────────────────────────────
  {
    id: 'l_garden',
    requester_id: 'u_david',
    title: 'Community garden tidy at Marlborough Way',
    description:
      'Our small community garden at Marlborough Way has been neglected over the winter. The bedding plants need to come out, beds turning over, fresh bark mulch laid, and a general tidy of the shared seating area. Tools provided.',
    location: 'Marlborough Way, Leicester',
    postcode: 'LE3 8RS',
    date: iso(daysFromNow(9)),
    helpers_needed: 3,
    duration_hours: FULL_DAY,
    category: 'gardening',
    photo_url: PHOTOS.gardening,
    status: 'Filled',
    created_at: isoT(subDays(TODAY, 14)),
    offers: [
      {
        // u_priya (Director of Housing) replaces Aisha here — keeps Aisha
        // under her 14h cap and gives the demo a "directors using their days" moment.
        id: 'o_garden_a',
        helper_id: 'u_priya',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 12)),
        decided_at: isoT(subDays(TODAY, 10)),
        approval: {
          id: 'a_garden_a',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 10)),
          decided_at: isoT(subDays(TODAY, 8)),
        },
      },
      {
        id: 'o_garden_b',
        helper_id: 'u_chloe',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 11)),
        decided_at: isoT(subDays(TODAY, 9)),
        approval: {
          id: 'a_garden_b',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 9)),
          decided_at: isoT(subDays(TODAY, 7)),
        },
      },
      {
        id: 'o_garden_c',
        helper_id: 'u_lauren',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 10)),
        decided_at: isoT(subDays(TODAY, 8)),
        approval: {
          id: 'a_garden_c',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 8)),
          decided_at: isoT(subDays(TODAY, 6)),
        },
      },
    ],
  },
  {
    id: 'l_walking',
    requester_id: 'u_olivia',
    title: 'Walking & talking — tenant wellbeing event',
    description:
      "A gentle 4km walk around Wollaton Park with our older tenants, ending with coffee and cake at the cafe. We're pairing each tenant with a buddy from the walking group — we need four staff to be those buddies for the day.",
    location: 'Wollaton Park, Nottingham',
    postcode: 'NG8 2AE',
    date: iso(daysFromNow(7)),
    helpers_needed: 4,
    duration_hours: FULL_DAY,
    category: 'event support',
    photo_url: PHOTOS.walking,
    status: 'Filled',
    created_at: isoT(subDays(TODAY, 21)),
    offers: [
      {
        id: 'o_walking_a',
        helper_id: 'u_tom',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 19)),
        decided_at: isoT(subDays(TODAY, 17)),
        approval: {
          id: 'a_walking_a',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 17)),
          decided_at: isoT(subDays(TODAY, 15)),
        },
      },
      {
        id: 'o_walking_b',
        helper_id: 'u_raj',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 18)),
        decided_at: isoT(subDays(TODAY, 16)),
        approval: {
          id: 'a_walking_b',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 16)),
          decided_at: isoT(subDays(TODAY, 14)),
        },
      },
      {
        id: 'o_walking_c',
        helper_id: 'u_julia',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 17)),
        decided_at: isoT(subDays(TODAY, 15)),
        approval: {
          id: 'a_walking_c',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 15)),
          decided_at: isoT(subDays(TODAY, 13)),
        },
      },
      {
        id: 'o_walking_d',
        helper_id: 'u_kemi',
        status: 'auto_approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 16)),
        decided_at: isoT(subDays(TODAY, 14)),
        approval: {
          id: 'a_walking_d',
          status: 'auto_approved',
          requested_at: isoT(subDays(TODAY, 14)),
          decided_at: isoT(subDays(TODAY, 1)),
          notes: 'Auto-approved after 10 working days without manager response.',
        },
      },
    ],
  },

  // ── IN PROGRESS (today) ──────────────────────────────────────────────────
  {
    id: 'l_spring',
    requester_id: 'u_david',
    title: 'Hawthorne Estate spring tidy',
    description:
      "Big day! Across the Hawthorne Estate we're clearing weeds from the parking bays, pruning back the hedges that have grown into the footpath, replacing the bench at the playground and giving the bin store a proper scrub. Lunch on us at the community centre.",
    location: 'Hawthorne Estate, Mansfield',
    postcode: 'NG18 5LP',
    date: iso(TODAY),
    helpers_needed: 5,
    duration_hours: FULL_DAY,
    category: 'estate tidy',
    photo_url: PHOTOS.tidy,
    status: 'In Progress',
    created_at: isoT(subDays(TODAY, 28)),
    offers: [
      {
        id: 'o_spring_a',
        helper_id: 'u_aisha',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 26)),
        decided_at: isoT(subDays(TODAY, 24)),
        approval: {
          id: 'a_spring_a',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 24)),
          decided_at: isoT(subDays(TODAY, 22)),
        },
      },
      {
        id: 'o_spring_b',
        helper_id: 'u_ben',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 25)),
        decided_at: isoT(subDays(TODAY, 23)),
        approval: {
          id: 'a_spring_b',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 23)),
          decided_at: isoT(subDays(TODAY, 21)),
        },
      },
      {
        id: 'o_spring_c',
        helper_id: 'u_sara',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 24)),
        decided_at: isoT(subDays(TODAY, 22)),
        approval: {
          id: 'a_spring_c',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 22)),
          decided_at: isoT(subDays(TODAY, 20)),
        },
      },
      {
        id: 'o_spring_d',
        helper_id: 'u_nadia',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 23)),
        decided_at: isoT(subDays(TODAY, 21)),
        approval: {
          id: 'a_spring_d',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 21)),
          decided_at: isoT(subDays(TODAY, 19)),
        },
      },
      {
        id: 'o_spring_e',
        helper_id: 'u_lauren',
        status: 'approved',
        hours: FULL_DAY,
        created_at: isoT(subDays(TODAY, 22)),
        decided_at: isoT(subDays(TODAY, 20)),
        approval: {
          id: 'a_spring_e',
          status: 'approved',
          requested_at: isoT(subDays(TODAY, 20)),
          decided_at: isoT(subDays(TODAY, 18)),
        },
      },
    ],
  },

  // ── COMPLETED ────────────────────────────────────────────────────────────
  {
    id: 'l_easter',
    requester_id: 'u_raj',
    title: 'Easter event — bunny hunt at Beechwood',
    description:
      'A family Easter egg hunt across the Beechwood Estate for our families with young kids. Helpers needed to hide the eggs at dawn, marshal the routes, run the cake stall and clear up afterwards. Brilliant fun, lots of muddy children.',
    location: 'Beechwood Estate, Coventry',
    postcode: 'CV2 1FB',
    date: iso(subWeeks(TODAY, 3)),
    helpers_needed: 4,
    duration_hours: FULL_DAY,
    category: 'event support',
    photo_url: PHOTOS.event,
    status: 'Completed',
    created_at: isoT(subWeeks(TODAY, 8)),
    offers: completedOffers('o_easter', ['u_chloe', 'u_aisha', 'u_kemi', 'u_julia'], subWeeks(TODAY, 3), FULL_DAY), // Aisha's one delivered day
  },
  {
    id: 'l_daffodils',
    requester_id: 'u_tom',
    title: 'Daffodils planting — Mill Lane sheltered scheme',
    description:
      "Planting 600 daffodil bulbs along the front borders of the Mill Lane sheltered scheme. Tenants chose the variety. Looks gorgeous when they're up — we did this last year and it lifted the whole street.",
    location: 'Mill Lane Sheltered Scheme, Leicester',
    postcode: 'LE4 9LW',
    date: iso(subWeeks(TODAY, 5)),
    helpers_needed: 3,
    duration_hours: FULL_DAY,
    category: 'gardening',
    photo_url: PHOTOS.gardening,
    status: 'Completed',
    created_at: isoT(subWeeks(TODAY, 10)),
    offers: completedOffers('o_daff', ['u_chloe', 'u_lauren', 'u_kemi'], subWeeks(TODAY, 5), FULL_DAY),
  },
  {
    id: 'l_festival',
    requester_id: 'u_ben',
    title: 'Litter pick after the Riverside community festival',
    description:
      'The annual Riverside Festival was a brilliant day out but it left the green looking like a small explosion. We need helpers for the morning-after litter pick — pickers, gloves, bags provided. Should take 3-4 hours, finish with breakfast at the community café.',
    location: 'Riverside Green, Leicester',
    postcode: 'LE5 3GH',
    date: iso(subWeeks(TODAY, 4)),
    helpers_needed: 5,
    duration_hours: HALF_DAY,
    category: 'litter pick',
    photo_url: PHOTOS.litter,
    status: 'Completed',
    created_at: isoT(subWeeks(TODAY, 7)),
    offers: completedOffers('o_fest', ['u_olivia', 'u_chloe', 'u_nadia', 'u_kemi', 'u_lauren'], subWeeks(TODAY, 4), HALF_DAY), // u_olivia (Head of CX) replaces Aisha — keeps her under 14h cap
  },
  {
    id: 'l_beech',
    requester_id: 'u_sara',
    title: 'Decorate communal lounge at Beech House',
    description:
      "Beech House's communal lounge hadn't been redecorated since the property was built in 2002 — tenants asked for a brighter, warmer space. Two coats of primer and emulsion, new skirting, hanging the framed prints donated by a local artist.",
    location: 'Beech House, Loughborough',
    postcode: 'LE11 3JP',
    date: iso(subWeeks(TODAY, 2)),
    helpers_needed: 6,
    duration_hours: FULL_DAY,
    category: 'decorating',
    photo_url: PHOTOS.decorating,
    status: 'Completed',
    created_at: isoT(subWeeks(TODAY, 6)),
    offers: completedOffers(
      'o_beech',
      ['u_marcus', 'u_tom', 'u_ben', 'u_chloe', 'u_nadia', 'u_kemi'], // u_marcus (Dir Property Services) replaces Aisha
      subWeeks(TODAY, 2),
      FULL_DAY
    ),
  },

  // ── CANCELLED ────────────────────────────────────────────────────────────
  {
    id: 'l_moves',
    requester_id: 'u_julia',
    title: 'Furniture moves for two new tenancies',
    description:
      "Originally planned for two new tenancies on the Birch Estate but the moving dates have been pushed back by the families. We'll relist closer to the time — keeping it here as a record.",
    location: 'Birch Estate, Nottingham',
    postcode: 'NG3 4LB',
    date: iso(daysFromNow(7)),
    helpers_needed: 2,
    duration_hours: HALF_DAY,
    category: 'furniture build',
    photo_url: null,
    status: 'Cancelled',
    created_at: isoT(subDays(TODAY, 12)),
    offers: [],
  },
];

function completedOffers(
  prefix: string,
  helpers: string[],
  listingDate: Date,
  hours: number
): SeedOffer[] {
  return helpers.map((helper, i) => ({
    id: `${prefix}_${i}`,
    helper_id: helper,
    status: 'completed' as OfferStatus,
    hours,
    created_at: isoT(subDays(listingDate, 14 - i)),
    decided_at: isoT(subDays(listingDate, 10 - i)),
    helper_confirmed_at: isoT(addDays(listingDate, 1)),
    requester_confirmed_at: isoT(addDays(listingDate, 2)),
    approval: {
      id: `${prefix}_${i}_a`,
      status: 'approved',
      requested_at: isoT(subDays(listingDate, 10 - i)),
      decided_at: isoT(subDays(listingDate, 8 - i)),
    },
  }));
}

// ── inserts ──────────────────────────────────────────────────────────────────

const insertListing = db.prepare(
  `INSERT INTO listings (id, requester_id, title, description, location, postcode, date,
    helpers_needed, duration_hours, category, photo_url, status, created_at)
   VALUES (@id, @requester_id, @title, @description, @location, @postcode, @date,
    @helpers_needed, @duration_hours, @category, @photo_url, @status, @created_at)`
);

const insertOffer = db.prepare(
  `INSERT INTO offers (id, listing_id, helper_id, status, hours, created_at, decided_at,
    helper_confirmed_at, requester_confirmed_at)
   VALUES (@id, @listing_id, @helper_id, @status, @hours, @created_at, @decided_at,
    @helper_confirmed_at, @requester_confirmed_at)`
);

const insertApproval = db.prepare(
  `INSERT INTO approvals (id, offer_id, manager_id, status, requested_at, decided_at, notes)
   VALUES (@id, @offer_id, @manager_id, @status, @requested_at, @decided_at, @notes)`
);

// resolve manager from user table
function managerFor(helperId: string): string {
  const row = db.prepare('SELECT manager_id FROM users WHERE id = ?').get(helperId) as
    | { manager_id: string | null }
    | undefined;
  return row?.manager_id ?? 'u_simon';
}

db.transaction(() => {
  for (const l of listings) {
    const { offers, ...rest } = l;
    insertListing.run(rest);
    for (const o of offers) {
      insertOffer.run({
        id: o.id,
        listing_id: l.id,
        helper_id: o.helper_id,
        status: o.status,
        hours: o.hours,
        created_at: o.created_at,
        decided_at: o.decided_at ?? null,
        helper_confirmed_at: o.helper_confirmed_at ?? null,
        requester_confirmed_at: o.requester_confirmed_at ?? null,
      });
      if (o.approval) {
        insertApproval.run({
          id: o.approval.id,
          offer_id: o.id,
          manager_id: managerFor(o.helper_id),
          status: o.approval.status,
          requested_at: o.approval.requested_at,
          decided_at: o.approval.decided_at ?? null,
          notes: o.approval.notes ?? null,
        });
      }
    }
  }
})();

// ── notifications ────────────────────────────────────────────────────────────

const insertNote = db.prepare(
  `INSERT INTO notifications (id, user_id, kind, payload, read, created_at, link)
   VALUES (@id, @user_id, @kind, @payload, @read, @created_at, @link)`
);

interface SeedNote {
  id: string;
  user_id: string;
  kind: NotificationKind;
  payload: Record<string, unknown>;
  read: 0 | 1;
  created_at: string;
  link: string | null;
}

const notes: SeedNote[] = [
  // For Aisha (the suggested default sign-in) — give the bell something to show.
  // Note: Aisha is on the Hawthorne spring tidy (today), and is the requester of
  // the Riverside paint listing — these notifications mirror that.
  {
    id: 'n_aisha_1',
    user_id: 'u_aisha',
    kind: 'reminder_48h',
    payload: { listing_id: 'l_spring', listing_title: 'Hawthorne Estate spring tidy' },
    read: 1,
    created_at: isoT(subDays(TODAY, 2)),
    link: '/listings/l_spring',
  },
  {
    id: 'n_aisha_2',
    user_id: 'u_aisha',
    kind: 'offer_received',
    payload: { listing_id: 'l_paint', listing_title: 'Repaint the Riverside community room', helper_name: 'Chloe Bennett' },
    read: 0,
    created_at: isoT(subDays(TODAY, 1)),
    link: '/listings/l_paint',
  },
  {
    id: 'n_aisha_3',
    user_id: 'u_aisha',
    kind: 'approval_granted',
    payload: { listing_id: 'l_spring', listing_title: 'Hawthorne Estate spring tidy' },
    read: 1,
    created_at: isoT(subDays(TODAY, 18)),
    link: '/listings/l_spring',
  },
  {
    id: 'n_aisha_4',
    user_id: 'u_aisha',
    kind: 'confirm_prompt',
    payload: { listing_id: 'l_spring', listing_title: 'Hawthorne Estate spring tidy' },
    read: 0,
    created_at: isoT(TODAY),
    link: '/listings/l_spring',
  },
  // For David — a couple of pending approvals + a manager reminder
  {
    id: 'n_david_1',
    user_id: 'u_david',
    kind: 'approval_needed',
    payload: { offer_id: 'o_digital_a', helper_name: 'Nadia Rahman', listing_title: 'Digital skills drop-in for older tenants' },
    read: 0,
    created_at: isoT(subDays(TODAY, 3)),
    link: '/approvals',
  },
  // For Simon (Lauren and Nadia's manager) — pending approval for Lauren? Actually Nadia reports to Raj.
  // The seed has Nadia awaiting_manager → manager is Raj.
  {
    id: 'n_raj_1',
    user_id: 'u_raj',
    kind: 'approval_needed',
    payload: { offer_id: 'o_digital_a', helper_name: 'Nadia Rahman', listing_title: 'Digital skills drop-in for older tenants' },
    read: 0,
    created_at: isoT(subDays(TODAY, 3)),
    link: '/approvals',
  },
  // For Jen (admin) — heads-up on the auto-approved item
  {
    id: 'n_jen_1',
    user_id: 'u_jen',
    kind: 'auto_approved_admin',
    payload: { offer_id: 'o_walking_d', helper_name: 'Kemi Adeyemi', manager_name: 'Simon Quinn', listing_title: 'Walking & talking — tenant wellbeing event' },
    read: 0,
    created_at: isoT(subDays(TODAY, 1)),
    link: '/admin',
  },
  // For Chloe — her offer is pending acceptance
  {
    id: 'n_chloe_1',
    user_id: 'u_chloe',
    kind: 'offer_accepted',
    payload: { listing_title: 'Litter pick after the Riverside community festival' },
    read: 1,
    created_at: isoT(subWeeks(TODAY, 4)),
    link: '/listings/l_festival',
  },
];

db.transaction(() => {
  for (const n of notes) {
    insertNote.run({
      ...n,
      payload: JSON.stringify(n.payload),
    });
  }
})();

// ── done ─────────────────────────────────────────────────────────────────────

const counts = {
  users: (db.prepare('SELECT COUNT(*) c FROM users').get() as { c: number }).c,
  listings: (db.prepare('SELECT COUNT(*) c FROM listings').get() as { c: number }).c,
  offers: (db.prepare('SELECT COUNT(*) c FROM offers').get() as { c: number }).c,
  approvals: (db.prepare('SELECT COUNT(*) c FROM approvals').get() as { c: number }).c,
  notifications: (db.prepare('SELECT COUNT(*) c FROM notifications').get() as { c: number }).c,
};

const delivered = (
  db.prepare("SELECT COALESCE(SUM(hours),0) h FROM offers WHERE status = 'completed'").get() as {
    h: number;
  }
).h;
const committed = (
  db
    .prepare(
      "SELECT COALESCE(SUM(hours),0) h FROM offers WHERE status IN ('approved','auto_approved','confirmed_helper','confirmed_requester')"
    )
    .get() as { h: number }
).h;

console.log('✓ seeded data.db');
console.log('  ', counts);
console.log(`  delivered=${delivered}h committed=${committed}h`);

// Fold the WAL back into the main file, then write a clean standalone snapshot.
// The deployed app (Vercel) copies this snapshot into /tmp on cold start, so it
// boots with the same realistic demo data. See src/lib/db.ts.
db.pragma('wal_checkpoint(TRUNCATE)');
db.close();

const SNAPSHOT_PATH = path.join(process.cwd(), 'seed', 'snapshot.db');
fs.copyFileSync(DB_PATH, SNAPSHOT_PATH);
console.log(`✓ wrote snapshot → ${path.relative(process.cwd(), SNAPSHOT_PATH)}`);
