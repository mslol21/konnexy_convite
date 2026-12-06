import type { LocalRsvpResponse, StudioDraft } from "@/types/invitation";

const DRAFT_KEY_PREFIX = "konnexy:demo:draft:";
const RSVP_KEY_PREFIX = "konnexy:demo:rsvp:";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadStudioDraft(slug: string): StudioDraft | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioDraft;
    if (!parsed || typeof parsed !== "object" || !parsed.event) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStudioDraft(slug: string, draft: StudioDraft): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${slug}`, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearStudioDraft(slug: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(`${DRAFT_KEY_PREFIX}${slug}`);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalRsvp(slug: string): LocalRsvpResponse | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(`${RSVP_KEY_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalRsvpResponse;
    if (!parsed || typeof parsed !== "object" || !parsed.guestName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalRsvp(slug: string, response: LocalRsvpResponse): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(`${RSVP_KEY_PREFIX}${slug}`, JSON.stringify(response));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalRsvp(slug: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(`${RSVP_KEY_PREFIX}${slug}`);
  } catch {
    // ignore storage errors
  }
}
