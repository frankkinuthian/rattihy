// Shared domain types used by the admin (apps/app) and public site (apps/web).
// Placeholder shapes: refine these once the API/data model is decided.

export type ID = string | number;

export interface Gig {
  id: ID;
  date: string; // ISO 8601
  venue: string;
  city: string;
  country: string;
  ticketUrl?: string;
  rsvpUrl?: string;
}

export type MediaKind = "mix" | "song" | "podcast";

export interface Release {
  id: ID;
  kind: MediaKind;
  title: string;
  subtitle?: string; // e.g. "feat. X" or "Live set"
  durationSeconds?: number;
  coverUrl?: string;
  listenUrl: string;
  featured?: boolean;
  releasedAt?: string; // ISO 8601
}

export interface Venture {
  id: ID;
  name: string;
  role: string; // e.g. "Founder", "Investor"
  logoUrl?: string;
  url?: string;
}
