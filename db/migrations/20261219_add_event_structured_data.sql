-- Nullable fields must be populated from verified event sources only.
ALTER TABLE events
  ADD COLUMN IF NOT EXISTS performer text,
  ADD COLUMN IF NOT EXISTS end_date timestamp,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS organizer_url text,
  ADD COLUMN IF NOT EXISTS event_status text NOT NULL DEFAULT 'EventScheduled';
