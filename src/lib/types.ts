// Shared types for the prototype. Kept simple — no ORM, just typed rows.

export type Directorate =
  | 'Housing'
  | 'Property Services'
  | 'Customer Experience'
  | 'Corporate Services';

export type Category =
  | 'furniture build'
  | 'gardening'
  | 'litter pick'
  | 'estate tidy'
  | 'decorating'
  | 'digital help'
  | 'event support'
  | 'other';

export const CATEGORIES: Category[] = [
  'furniture build',
  'gardening',
  'litter pick',
  'estate tidy',
  'decorating',
  'digital help',
  'event support',
  'other',
];

export type ListingStatus = 'Open' | 'Filled' | 'In Progress' | 'Completed' | 'Cancelled';
export type OfferStatus =
  | 'pending_requester'   // helper offered, requester not yet accepted
  | 'awaiting_manager'    // requester accepted, manager hasn't approved
  | 'approved'            // manager approved
  | 'declined_requester'  // requester said no
  | 'declined_manager'    // manager said no
  | 'withdrawn'           // helper pulled out
  | 'confirmed_helper'    // helper confirmed after the date (one-sided)
  | 'confirmed_requester' // requester confirmed after the date (one-sided)
  | 'completed'           // both confirmed — hours counted
  | 'auto_approved';      // 10+ working days, auto-approved

export interface User {
  id: string;
  name: string;
  email: string;
  job_title: string;
  directorate: Directorate;
  manager_id: string | null;
  is_admin: 0 | 1;
  avatar_seed: string; // for generating an avatar colour/initials
}

export interface Listing {
  id: string;
  requester_id: string;
  title: string;
  description: string;
  location: string;
  postcode: string | null;
  date: string;            // ISO yyyy-mm-dd
  helpers_needed: number;
  duration_hours: number;  // 3.5 or 7
  category: Category;
  photo_url: string | null;
  status: ListingStatus;
  created_at: string;
}

export interface Offer {
  id: string;
  listing_id: string;
  helper_id: string;
  status: OfferStatus;
  hours: number;            // = listing.duration_hours
  created_at: string;
  decided_at: string | null;
  helper_confirmed_at: string | null;
  requester_confirmed_at: string | null;
}

export interface Approval {
  id: string;
  offer_id: string;
  manager_id: string;
  status: 'pending' | 'approved' | 'declined' | 'auto_approved';
  requested_at: string;
  decided_at: string | null;
  notes: string | null;
}

export type NotificationKind =
  | 'offer_received'        // requester
  | 'offer_accepted'        // helper
  | 'offer_declined'        // helper
  | 'approval_needed'       // manager
  | 'approval_granted'      // helper + requester
  | 'approval_declined'     // helper
  | 'approval_reminder'     // manager — 5 day reminder
  | 'auto_approved_admin'   // admin
  | 'reminder_48h'          // both
  | 'confirm_prompt'        // both
  | 'listing_filled'        // requester
  | 'helper_withdrew';      // requester

export interface Notification {
  id: string;
  user_id: string;
  kind: NotificationKind;
  payload: string;       // JSON
  read: 0 | 1;
  created_at: string;
  link: string | null;
}
