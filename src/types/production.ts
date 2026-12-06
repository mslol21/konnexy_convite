import type { InvitationEventData, RsvpStatus, ThemePaletteId } from "./invitation";

export type EventLifecycleStatus = "draft" | "published";

export type MediaSlot = "hero" | "momento-1" | "momento-2" | "momento-3";

export interface ProductionEventRecord {
  id: string;
  slug: string;
  templateId: string;
  status: EventLifecycleStatus;
  draftData: InvitationEventData;
  draftThemeId: ThemePaletteId;
  publishedData: InvitationEventData | null;
  publishedThemeId: ThemePaletteId | null;
  publishedVersion: number;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  eventId: string;
  slot: MediaSlot;
  objectKey: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  createdAt: string;
}

export type GuestGroupRsvpState = "awaiting" | "confirmed" | "declined";

export interface ServerRsvpRecord {
  id: string;
  eventId: string;
  guestGroupId: string;
  status: RsvpStatus;
  adultsCount: number;
  childrenCount: number;
  note: string;
  updatedAt: string;
}

export interface GuestGroupWithRsvp {
  id: string;
  eventId: string;
  name: string;
  maxGuests: number;
  token: string;
  rsvpState: GuestGroupRsvpState;
  rsvp: ServerRsvpRecord | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicGuestContext {
  groupId: string;
  groupName: string;
  maxGuests: number;
  token: string;
  rsvp: ServerRsvpRecord | null;
}

export interface HostDashboardSummary {
  totalConfirmedPeople: number;
  confirmedAdults: number;
  confirmedChildren: number;
  confirmedGroups: number;
  declinedGroups: number;
  awaitingGroups: number;
  totalGroups: number;
}

export interface HostDashboardData {
  event: {
    id: string;
    slug: string;
    childName: string;
    celebrationLine: string;
    dateLabel: string;
    timeLabel: string;
    status: EventLifecycleStatus;
    publishedAt: string | null;
  };
  summary: HostDashboardSummary;
  groups: Array<{
    id: string;
    name: string;
    maxGuests: number;
    rsvpState: GuestGroupRsvpState;
    adultsCount: number;
    childrenCount: number;
    note: string;
    updatedAt: string | null;
  }>;
}
