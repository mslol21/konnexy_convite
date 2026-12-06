export type ThemePaletteId =
  | "marfim-goiaba"
  | "areia-oliva"
  | "ceu-terracota"
  | "linho-ameixa"
  | "perola-oliva"
  | "champanhe-borgonha";

export type EventCategoryId =
  | "aniversario-infantil"
  | "casamento"
  | "aniversario-adulto"
  | "cha-bebe"
  | "eventos";

export type InvitationTemplateId = "miguel-1-aninho" | "casamento-atelier";

export interface WeddingDetails {
  monogram: string;
  ceremonyTitle: string;
  ceremonyTime: string;
  ceremonyVenue: string;
  ceremonyAddress: string;
  receptionTitle: string;
  receptionTime: string;
  receptionVenue: string;
  dressCode: string;
  giftMessage: string;
  giftListUrl: string;
  giftPixKey: string;
  giftPixLabel: string;
}

export interface ThemeTokens {
  paper: string;
  paperWarm: string;
  paperCard: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  accentContrast: string;
  line: string;
  balloonFill: string;
  balloonHighlight: string;
  shadowTint: string;
}

export interface InvitationTheme {
  id: ThemePaletteId;
  name: string;
  description: string;
  swatches: [string, string, string];
  tokens: ThemeTokens;
}

export interface HeroPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface StoryMoment {
  id: string;
  period: string;
  caption: string;
  photoSrc: string;
  photoAlt: string;
  width: number;
  height: number;
}

export interface InvitationEventData {
  slug: string;
  childName: string;
  celebrationLine: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  address: string;
  mapUrl: string;
  familyMessage: string;
  familySignature: string;
  rsvpDeadlineLabel: string;
  heroPhoto: HeroPhoto;
  showStory: boolean;
  moments: StoryMoment[];
  weddingDetails?: WeddingDetails;
}

export type RsvpStatus = "confirmed" | "declined";

export interface LocalRsvpResponse {
  status: RsvpStatus;
  guestName: string;
  adultsCount: number;
  childrenCount: number;
  note: string;
  updatedAt: string;
}

export interface StudioDraft {
  event: InvitationEventData;
  themeId: ThemePaletteId;
  updatedAt: string;
}
