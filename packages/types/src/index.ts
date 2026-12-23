// Shared domain schemas used by the admin (apps/app), public site (apps/web),
// and API (apps/api). Effect Schema is the single source of truth.
import { Schema } from "effect";

export const GigStatus = Schema.Literals(["draft", "published", "done", "cancelled"]);
export type GigStatus = typeof GigStatus.Type;

export const Gig = Schema.Struct({
  id: Schema.String,
  date: Schema.NonEmptyString,
  venue: Schema.NonEmptyString,
  city: Schema.NonEmptyString,
  country: Schema.NonEmptyString,
  ticketUrl: Schema.optional(Schema.String),
  rsvpUrl: Schema.optional(Schema.String),
  status: GigStatus,
});
export type Gig = typeof Gig.Type;

export const GigInput = Schema.Struct({
  date: Schema.NonEmptyString,
  venue: Schema.NonEmptyString,
  city: Schema.NonEmptyString,
  country: Schema.NonEmptyString,
  ticketUrl: Schema.optional(Schema.String),
  rsvpUrl: Schema.optional(Schema.String),
  status: Schema.optional(GigStatus),
});
export type GigInput = typeof GigInput.Type;

export const decodeGig = Schema.decodeUnknownSync(Gig);
export const decodeGigInput = Schema.decodeUnknownSync(GigInput);

export const MediaFileKind = Schema.Literals(["photo", "clip"]);
export type MediaFileKind = typeof MediaFileKind.Type;

export const Media = Schema.Struct({
  id: Schema.String,
  gigId: Schema.optional(Schema.String),
  kind: MediaFileKind,
  key: Schema.NonEmptyString, // R2 object key
  caption: Schema.optional(Schema.String),
  status: GigStatus,
});
export type Media = typeof Media.Type;

export const MediaInput = Schema.Struct({
  gigId: Schema.optional(Schema.String),
  kind: MediaFileKind,
  key: Schema.NonEmptyString,
  caption: Schema.optional(Schema.String),
  status: Schema.optional(GigStatus),
});
export type MediaInput = typeof MediaInput.Type;
export const decodeMedia = Schema.decodeUnknownSync(Media);
export const decodeMediaInput = Schema.decodeUnknownSync(MediaInput);

export const MediaPatch = Schema.Struct({
  gigId: Schema.optional(Schema.String),
  kind: Schema.optional(MediaFileKind),
  key: Schema.optional(Schema.NonEmptyString),
  caption: Schema.optional(Schema.String),
  status: Schema.optional(GigStatus),
});
export type MediaPatch = typeof MediaPatch.Type;
export const decodeMediaPatch = Schema.decodeUnknownSync(MediaPatch);

export const BookingStatus = Schema.Literals(["new", "quoted", "deposit-paid", "confirmed", "done", "cancelled"]);
export type BookingStatus = typeof BookingStatus.Type;

export const Booking = Schema.Struct({
  id: Schema.String,
  contactName: Schema.NonEmptyString,
  email: Schema.NonEmptyString,
  phone: Schema.optional(Schema.String),
  eventDate: Schema.NonEmptyString,
  city: Schema.NonEmptyString,
  venue: Schema.optional(Schema.String),
  crowdSize: Schema.optional(Schema.Number),
  setLengthMinutes: Schema.optional(Schema.Number),
  budgetKes: Schema.optional(Schema.Number),
  notes: Schema.optional(Schema.String),
  status: BookingStatus,
  feeKes: Schema.optional(Schema.Number),
  depositKes: Schema.optional(Schema.Number),
});
export type Booking = typeof Booking.Type;

export const BookingInput = Schema.Struct({
  contactName: Schema.NonEmptyString,
  email: Schema.NonEmptyString,
  phone: Schema.optional(Schema.String),
  eventDate: Schema.NonEmptyString,
  city: Schema.NonEmptyString,
  venue: Schema.optional(Schema.String),
  crowdSize: Schema.optional(Schema.Number),
  setLengthMinutes: Schema.optional(Schema.Number),
  budgetKes: Schema.optional(Schema.Number),
  notes: Schema.optional(Schema.String),
});
export type BookingInput = typeof BookingInput.Type;
export const decodeBooking = Schema.decodeUnknownSync(Booking);
export const decodeBookingInput = Schema.decodeUnknownSync(BookingInput);

export const BookingPatch = Schema.Struct({
  contactName: Schema.optional(Schema.NonEmptyString),
  email: Schema.optional(Schema.NonEmptyString),
  phone: Schema.optional(Schema.String),
  eventDate: Schema.optional(Schema.NonEmptyString),
  city: Schema.optional(Schema.NonEmptyString),
  venue: Schema.optional(Schema.String),
  crowdSize: Schema.optional(Schema.Number),
  setLengthMinutes: Schema.optional(Schema.Number),
  budgetKes: Schema.optional(Schema.Number),
  notes: Schema.optional(Schema.String),
  status: Schema.optional(BookingStatus),
  feeKes: Schema.optional(Schema.Number),
  depositKes: Schema.optional(Schema.Number),
});
export type BookingPatch = typeof BookingPatch.Type;
export const decodeBookingPatch = Schema.decodeUnknownSync(BookingPatch);

export type MediaKind = "mix" | "song" | "podcast";

export interface Release {
  id: string;
  kind: MediaKind;
  title: string;
  subtitle?: string;
  durationSeconds?: number;
  coverUrl?: string;
  listenUrl: string;
  featured?: boolean;
  releasedAt?: string;
}

export interface Venture {
  id: string;
  name: string;
  role: string;
  logoUrl?: string;
  url?: string;
}
