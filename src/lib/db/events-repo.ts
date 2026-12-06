import { DEFAULT_THEME_ID, INVITATION_THEMES } from "@/data/themes";
import { getTemplateById } from "@/data/templates";
import {
  generateGuestToken,
  generateHostAccessCode,
  hashSecret,
  verifySecret,
} from "@/lib/auth";
import { getDb } from "@/lib/db/client";
import type {
  InvitationEventData,
  InvitationTemplateId,
  RsvpStatus,
  ThemePaletteId,
} from "@/types/invitation";
import type {
  EventLifecycleStatus,
  GuestGroupRsvpState,
  GuestGroupWithRsvp,
  HostDashboardData,
  MediaAssetRecord,
  MediaSlot,
  ProductionEventRecord,
  PublicGuestContext,
  ServerRsvpRecord,
} from "@/types/production";

const RESERVED_SLUGS = new Set([
  "miguel",
  "clara-e-lucas",
  "novo",
  "api",
  "studio",
  "painel",
  "admin",
]);

export function normalizeSlug(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function validateSlug(slug: string): string | null {
  if (!slug || slug.length < 2) {
    return "O slug deve ter pelo menos 2 caracteres (letras minúsculas, números e hífen).";
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return "Use apenas letras minúsculas, números e hífens simples no slug.";
  }
  if (RESERVED_SLUGS.has(slug)) {
    return `O endereço "${slug}" é reservado para a demonstração ou rotas do sistema. Escolha outro slug.`;
  }
  return null;
}

export function normalizeThemeId(themeId: string | null | undefined): ThemePaletteId {
  if (themeId && themeId in INVITATION_THEMES) {
    return themeId as ThemePaletteId;
  }
  return DEFAULT_THEME_ID;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return new Date(value).toISOString();
  return new Date().toISOString();
}

function computeHasUnpublishedChanges(
  status: EventLifecycleStatus,
  draftData: InvitationEventData,
  draftThemeId: ThemePaletteId,
  publishedData: InvitationEventData | null,
  publishedThemeId: ThemePaletteId | null
): boolean {
  if (status !== "published" || !publishedData) return true;
  if (draftThemeId !== publishedThemeId) return true;
  return JSON.stringify(draftData) !== JSON.stringify(publishedData);
}

interface EventRow {
  [key: string]: unknown;
  id: string;
  slug: string;
  template_id: string;
  status: EventLifecycleStatus;
  draft_data: InvitationEventData;
  draft_theme_id: string;
  published_data: InvitationEventData | null;
  published_theme_id: string | null;
  published_version: number;
  published_at: Date | string | null;
  host_access_code_hash: string;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapEventRow(row: EventRow): ProductionEventRecord {
  const draftThemeId = normalizeThemeId(row.draft_theme_id);
  const publishedThemeId = row.published_theme_id
    ? normalizeThemeId(row.published_theme_id)
    : null;
  const draftData = row.draft_data;
  const publishedData = row.published_data ?? null;

  return {
    id: row.id,
    slug: row.slug,
    templateId: row.template_id,
    status: row.status,
    draftData,
    draftThemeId,
    publishedData,
    publishedThemeId,
    publishedVersion: Number(row.published_version ?? 0),
    publishedAt: row.published_at ? toIsoString(row.published_at) : null,
    hasUnpublishedChanges: computeHasUnpublishedChanges(
      row.status,
      draftData,
      draftThemeId,
      publishedData,
      publishedThemeId
    ),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export async function createEventFromTemplate(input: {
  slug: string;
  childName: string;
  celebrationLine?: string;
  templateId?: InvitationTemplateId;
}): Promise<{ event: ProductionEventRecord; hostAccessCode: string }> {
  const normalizedSlug = normalizeSlug(input.slug);
  const slugError = validateSlug(normalizedSlug);
  if (slugError) {
    throw new Error(slugError);
  }

  const childName = input.childName.trim();
  if (!childName) {
    throw new Error("Informe o nome principal do evento (criança, casal ou anfitrião).");
  }

  const db = await getDb();
  const existing = await db.query<{ id: string }>(
    "SELECT id FROM events WHERE slug = $1 LIMIT 1",
    [normalizedSlug]
  );
  if (existing.rows.length > 0) {
    throw new Error(`Já existe um evento com o endereço "/convite/${normalizedSlug}".`);
  }

  const template = getTemplateById(input.templateId);
  const draftData: InvitationEventData = {
    ...structuredClone(template.defaultData),
    slug: normalizedSlug,
    childName,
    celebrationLine:
      input.celebrationLine?.trim() || template.defaultData.celebrationLine,
  };

  const hostAccessCode = generateHostAccessCode();
  const hostAccessCodeHash = hashSecret(hostAccessCode);

  const inserted = await db.query<EventRow>(
    `INSERT INTO events (
       slug,
       template_id,
       status,
       draft_data,
       draft_theme_id,
       host_access_code_hash
     )
     VALUES ($1, $2, 'draft', $3::jsonb, $4, $5)
     RETURNING *`,
    [
      normalizedSlug,
      template.id,
      JSON.stringify(draftData),
      template.defaultThemeId,
      hostAccessCodeHash,
    ]
  );

  return {
    event: mapEventRow(inserted.rows[0]),
    hostAccessCode,
  };
}

export const createEventFromMiguelTemplate = createEventFromTemplate;

export async function listEvents(): Promise<ProductionEventRecord[]> {
  const db = await getDb();
  const res = await db.query<EventRow>(
    "SELECT * FROM events ORDER BY updated_at DESC, created_at DESC"
  );
  return res.rows.map(mapEventRow);
}

export async function getEventById(id: string): Promise<ProductionEventRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = await getDb();
  const res = await db.query<EventRow>("SELECT * FROM events WHERE id = $1 LIMIT 1", [id]);
  if (res.rows.length === 0) return null;
  return mapEventRow(res.rows[0]);
}

export async function getPublishedEventBySlug(
  slug: string
): Promise<ProductionEventRecord | null> {
  const db = await getDb();
  const res = await db.query<EventRow>(
    "SELECT * FROM events WHERE slug = $1 AND status = 'published' AND published_data IS NOT NULL LIMIT 1",
    [slug]
  );
  if (res.rows.length === 0) return null;
  return mapEventRow(res.rows[0]);
}

export async function saveEventDraft(
  id: string,
  draftData: InvitationEventData,
  draftThemeId: ThemePaletteId
): Promise<ProductionEventRecord | null> {
  const db = await getDb();
  const existing = await getEventById(id);
  if (!existing) return null;

  const sanitizedDraft: InvitationEventData = {
    ...draftData,
    slug: existing.slug,
  };

  const res = await db.query<EventRow>(
    `UPDATE events
     SET draft_data = $2::jsonb,
         draft_theme_id = $3,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, JSON.stringify(sanitizedDraft), normalizeThemeId(draftThemeId)]
  );

  if (res.rows.length === 0) return null;
  return mapEventRow(res.rows[0]);
}

export async function publishEvent(id: string): Promise<ProductionEventRecord | null> {
  const db = await getDb();
  const res = await db.query<EventRow>(
    `UPDATE events
     SET status = 'published',
         published_data = draft_data,
         published_theme_id = draft_theme_id,
         published_version = published_version + 1,
         published_at = NOW(),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (res.rows.length === 0) return null;
  return mapEventRow(res.rows[0]);
}

export async function regenerateHostAccessCode(
  id: string
): Promise<{ event: ProductionEventRecord; hostAccessCode: string } | null> {
  const db = await getDb();
  const hostAccessCode = generateHostAccessCode();
  const hash = hashSecret(hostAccessCode);
  const res = await db.query<EventRow>(
    `UPDATE events
     SET host_access_code_hash = $2,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, hash]
  );
  if (res.rows.length === 0) return null;
  return { event: mapEventRow(res.rows[0]), hostAccessCode };
}

export async function verifyHostLogin(
  slug: string,
  accessCode: string
): Promise<ProductionEventRecord | null> {
  const normalizedSlug = normalizeSlug(slug);
  if (!normalizedSlug || !accessCode.trim()) return null;

  const db = await getDb();
  const res = await db.query<EventRow>(
    "SELECT * FROM events WHERE slug = $1 LIMIT 1",
    [normalizedSlug]
  );
  if (res.rows.length === 0) return null;

  const row = res.rows[0];
  const normalizedCode = accessCode.trim().toUpperCase();
  if (!verifySecret(normalizedCode, row.host_access_code_hash)) {
    return null;
  }

  return mapEventRow(row);
}

export async function recordMediaAsset(input: {
  eventId: string;
  slot: MediaSlot;
  objectKey: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
}): Promise<MediaAssetRecord> {
  const db = await getDb();
  const res = await db.query<{
    id: string;
    event_id: string;
    slot: MediaSlot;
    object_key: string;
    public_url: string;
    mime_type: string;
    size_bytes: number;
    alt_text: string;
    created_at: Date | string;
  }>(
    `INSERT INTO media_assets (
       event_id, slot, object_key, public_url, mime_type, size_bytes, alt_text
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      input.eventId,
      input.slot,
      input.objectKey,
      input.publicUrl,
      input.mimeType,
      input.sizeBytes,
      input.altText,
    ]
  );

  const row = res.rows[0];
  return {
    id: row.id,
    eventId: row.event_id,
    slot: row.slot,
    objectKey: row.object_key,
    publicUrl: row.public_url,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes),
    altText: row.alt_text,
    createdAt: toIsoString(row.created_at),
  };
}

interface GuestGroupJoinRow {
  [key: string]: unknown;
  id: string;
  event_id: string;
  name: string;
  max_guests: number;
  token: string;
  created_at: Date | string;
  updated_at: Date | string;
  rsvp_id: string | null;
  rsvp_status: RsvpStatus | null;
  rsvp_adults: number | null;
  rsvp_children: number | null;
  rsvp_note: string | null;
  rsvp_updated_at: Date | string | null;
}

function mapGuestGroupRow(row: GuestGroupJoinRow): GuestGroupWithRsvp {
  const rsvp: ServerRsvpRecord | null = row.rsvp_id
    ? {
        id: row.rsvp_id,
        eventId: row.event_id,
        guestGroupId: row.id,
        status: row.rsvp_status as RsvpStatus,
        adultsCount: Number(row.rsvp_adults ?? 0),
        childrenCount: Number(row.rsvp_children ?? 0),
        note: row.rsvp_note ?? "",
        updatedAt: toIsoString(row.rsvp_updated_at),
      }
    : null;

  const rsvpState: GuestGroupRsvpState = !rsvp
    ? "awaiting"
    : rsvp.status === "confirmed"
      ? "confirmed"
      : "declined";

  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    maxGuests: Number(row.max_guests),
    token: row.token,
    rsvpState,
    rsvp,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export async function createGuestGroup(input: {
  eventId: string;
  name: string;
  maxGuests: number;
}): Promise<GuestGroupWithRsvp> {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new Error("Informe o nome do grupo ou família.");
  }
  const maxGuests = Math.floor(Number(input.maxGuests));
  if (!Number.isFinite(maxGuests) || maxGuests < 1 || maxGuests > 30) {
    throw new Error("O limite de pessoas deve estar entre 1 e 30.");
  }

  const db = await getDb();
  const token = generateGuestToken();

  const inserted = await db.query<{
    id: string;
    event_id: string;
    name: string;
    max_guests: number;
    token: string;
    created_at: Date | string;
    updated_at: Date | string;
  }>(
    `INSERT INTO guest_groups (event_id, name, max_guests, token)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [input.eventId, trimmedName, maxGuests, token]
  );

  const row = inserted.rows[0];
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    maxGuests: Number(row.max_guests),
    token: row.token,
    rsvpState: "awaiting",
    rsvp: null,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export async function listGuestGroupsForEvent(
  eventId: string
): Promise<GuestGroupWithRsvp[]> {
  const db = await getDb();
  const res = await db.query<GuestGroupJoinRow>(
    `SELECT
       g.id,
       g.event_id,
       g.name,
       g.max_guests,
       g.token,
       g.created_at,
       g.updated_at,
       r.id AS rsvp_id,
       r.status AS rsvp_status,
       r.adults_count AS rsvp_adults,
       r.children_count AS rsvp_children,
       r.note AS rsvp_note,
       r.updated_at AS rsvp_updated_at
     FROM guest_groups g
     LEFT JOIN rsvp_responses r ON r.guest_group_id = g.id
     WHERE g.event_id = $1
     ORDER BY g.created_at ASC`,
    [eventId]
  );

  return res.rows.map(mapGuestGroupRow);
}

export async function deleteGuestGroup(
  eventId: string,
  groupId: string
): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(groupId)) return false;
  const db = await getDb();
  const res = await db.query(
    "DELETE FROM guest_groups WHERE id = $1 AND event_id = $2",
    [groupId, eventId]
  );
  return res.rowCount > 0;
}

export async function resolvePublicGuestToken(
  eventId: string,
  token: string
): Promise<PublicGuestContext | null> {
  const trimmed = token.trim();
  if (trimmed.length < 32) return null;

  const db = await getDb();
  const res = await db.query<GuestGroupJoinRow>(
    `SELECT
       g.id,
       g.event_id,
       g.name,
       g.max_guests,
       g.token,
       g.created_at,
       g.updated_at,
       r.id AS rsvp_id,
       r.status AS rsvp_status,
       r.adults_count AS rsvp_adults,
       r.children_count AS rsvp_children,
       r.note AS rsvp_note,
       r.updated_at AS rsvp_updated_at
     FROM guest_groups g
     LEFT JOIN rsvp_responses r ON r.guest_group_id = g.id
     WHERE g.event_id = $1 AND g.token = $2
     LIMIT 1`,
    [eventId, trimmed]
  );

  if (res.rows.length === 0) return null;
  const mapped = mapGuestGroupRow(res.rows[0]);
  return {
    groupId: mapped.id,
    groupName: mapped.name,
    maxGuests: mapped.maxGuests,
    token: mapped.token,
    rsvp: mapped.rsvp,
  };
}

export async function upsertRsvpByToken(input: {
  slug: string;
  token: string;
  status: RsvpStatus;
  adultsCount: number;
  childrenCount: number;
  note: string;
}): Promise<
  | { ok: true; rsvp: ServerRsvpRecord; groupName: string; maxGuests: number }
  | { ok: false; error: string; statusCode: number }
> {
  const event = await getPublishedEventBySlug(input.slug);
  if (!event) {
    return {
      ok: false,
      error: "Este convite não está publicado ou não foi encontrado.",
      statusCode: 404,
    };
  }

  const guest = await resolvePublicGuestToken(event.id, input.token);
  if (!guest) {
    return {
      ok: false,
      error: "Link individual de confirmação inválido ou não pertence a este evento.",
      statusCode: 404,
    };
  }

  if (input.status !== "confirmed" && input.status !== "declined") {
    return { ok: false, error: "Status de resposta inválido.", statusCode: 400 };
  }

  let adultsCount = 0;
  let childrenCount = 0;

  if (input.status === "confirmed") {
    adultsCount = Math.floor(Number(input.adultsCount));
    childrenCount = Math.floor(Number(input.childrenCount));

    if (
      !Number.isFinite(adultsCount) ||
      !Number.isFinite(childrenCount) ||
      adultsCount < 1 ||
      childrenCount < 0
    ) {
      return {
        ok: false,
        error: "Informe pelo menos 1 adulto e um número válido de crianças.",
        statusCode: 400,
      };
    }

    const total = adultsCount + childrenCount;
    if (total > guest.maxGuests) {
      return {
        ok: false,
        error: `Este convite permite no máximo ${guest.maxGuests} ${
          guest.maxGuests === 1 ? "pessoa" : "pessoas"
        } (você informou ${total}).`,
        statusCode: 400,
      };
    }
  }

  const note = (input.note ?? "").trim().slice(0, 400);
  const db = await getDb();

  // Idempotent upsert keyed by UNIQUE(guest_group_id):
  // double-clicks or retries safely update the single response row.
  const res = await db.query<{
    id: string;
    event_id: string;
    guest_group_id: string;
    status: RsvpStatus;
    adults_count: number;
    children_count: number;
    note: string;
    updated_at: Date | string;
  }>(
    `INSERT INTO rsvp_responses (
       event_id, guest_group_id, status, adults_count, children_count, note, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (guest_group_id)
     DO UPDATE SET
       status = EXCLUDED.status,
       adults_count = EXCLUDED.adults_count,
       children_count = EXCLUDED.children_count,
       note = EXCLUDED.note,
       updated_at = NOW()
     RETURNING *`,
    [event.id, guest.groupId, input.status, adultsCount, childrenCount, note]
  );

  const row = res.rows[0];
  return {
    ok: true,
    groupName: guest.groupName,
    maxGuests: guest.maxGuests,
    rsvp: {
      id: row.id,
      eventId: row.event_id,
      guestGroupId: row.guest_group_id,
      status: row.status,
      adultsCount: Number(row.adults_count),
      childrenCount: Number(row.children_count),
      note: row.note,
      updatedAt: toIsoString(row.updated_at),
    },
  };
}

export async function cancelRsvpByToken(input: {
  slug: string;
  token: string;
}): Promise<{ ok: true } | { ok: false; error: string; statusCode: number }> {
  const event = await getPublishedEventBySlug(input.slug);
  if (!event) {
    return {
      ok: false,
      error: "Este convite não está publicado ou não foi encontrado.",
      statusCode: 404,
    };
  }

  const guest = await resolvePublicGuestToken(event.id, input.token);
  if (!guest) {
    return {
      ok: false,
      error: "Link individual de confirmação inválido ou não pertence a este evento.",
      statusCode: 404,
    };
  }

  const db = await getDb();
  await db.query(
    "DELETE FROM rsvp_responses WHERE event_id = $1 AND guest_group_id = $2",
    [event.id, guest.groupId]
  );

  return { ok: true };
}

export async function getHostDashboardData(
  eventId: string
): Promise<HostDashboardData | null> {
  const event = await getEventById(eventId);
  if (!event) return null;

  const groups = await listGuestGroupsForEvent(event.id);
  const displayData = event.publishedData ?? event.draftData;

  let confirmedAdults = 0;
  let confirmedChildren = 0;
  let confirmedGroups = 0;
  let declinedGroups = 0;
  let awaitingGroups = 0;

  for (const group of groups) {
    if (group.rsvpState === "confirmed" && group.rsvp) {
      confirmedGroups += 1;
      confirmedAdults += group.rsvp.adultsCount;
      confirmedChildren += group.rsvp.childrenCount;
    } else if (group.rsvpState === "declined") {
      declinedGroups += 1;
    } else {
      awaitingGroups += 1;
    }
  }

  return {
    event: {
      id: event.id,
      slug: event.slug,
      childName: displayData.childName,
      celebrationLine: displayData.celebrationLine,
      dateLabel: displayData.dateLabel,
      timeLabel: displayData.timeLabel,
      status: event.status,
      publishedAt: event.publishedAt,
    },
    summary: {
      totalConfirmedPeople: confirmedAdults + confirmedChildren,
      confirmedAdults,
      confirmedChildren,
      confirmedGroups,
      declinedGroups,
      awaitingGroups,
      totalGroups: groups.length,
    },
    groups: groups.map((g) => ({
      id: g.id,
      name: g.name,
      maxGuests: g.maxGuests,
      rsvpState: g.rsvpState,
      adultsCount: g.rsvpState === "confirmed" && g.rsvp ? g.rsvp.adultsCount : 0,
      childrenCount: g.rsvpState === "confirmed" && g.rsvp ? g.rsvp.childrenCount : 0,
      note: g.rsvp?.note ?? "",
      updatedAt: g.rsvp?.updatedAt ?? null,
    })),
  };
}
