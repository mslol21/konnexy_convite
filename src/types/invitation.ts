export type ThemePaletteId =
  | "marfim-goiaba"
  | "areia-oliva"
  | "ceu-terracota"
  | "linho-ameixa";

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
