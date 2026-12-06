-- 0001_initial_schema.sql
-- Konnexy Convites: eventos reais, rascunho vs publicado, mídia imutável,
-- grupos de convidados com token aleatório e respostas RSVP idempotentes.
-- Nota: gen_random_uuid() é nativo no PostgreSQL 13+ (Neon e PGlite).

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  template_id TEXT NOT NULL DEFAULT 'miguel-1-aninho',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  draft_data JSONB NOT NULL,
  draft_theme_id TEXT NOT NULL DEFAULT 'marfim-goiaba',
  published_data JSONB,
  published_theme_id TEXT,
  published_version INTEGER NOT NULL DEFAULT 0 CHECK (published_version >= 0),
  published_at TIMESTAMPTZ,
  host_access_code_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT events_slug_format CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  CONSTRAINT events_slug_not_demo CHECK (slug <> 'miguel')
);

CREATE INDEX IF NOT EXISTS idx_events_status ON events (status);

CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  slot TEXT NOT NULL CHECK (slot IN ('hero', 'momento-1', 'momento-2', 'momento-3')),
  object_key TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  alt_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_event_id ON media_assets (event_id);

CREATE TABLE IF NOT EXISTS guest_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1),
  max_guests INTEGER NOT NULL CHECK (max_guests >= 1 AND max_guests <= 30),
  token TEXT NOT NULL UNIQUE CHECK (char_length(token) >= 32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guest_groups_event_id ON guest_groups (event_id);

CREATE TABLE IF NOT EXISTS rsvp_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  guest_group_id UUID NOT NULL UNIQUE REFERENCES guest_groups(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'declined')),
  adults_count INTEGER NOT NULL DEFAULT 0 CHECK (adults_count >= 0),
  children_count INTEGER NOT NULL DEFAULT 0 CHECK (children_count >= 0),
  note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT rsvp_confirmed_has_people CHECK (
    (status = 'confirmed' AND adults_count >= 1) OR
    (status = 'declined' AND adults_count = 0 AND children_count = 0)
  )
);

CREATE INDEX IF NOT EXISTS idx_rsvp_responses_event_id ON rsvp_responses (event_id);
