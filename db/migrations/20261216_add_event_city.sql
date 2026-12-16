-- Run before deploying the city-aware application. Existing events remain in Prague.
BEGIN;
ALTER TABLE events ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT 'prague';
CREATE INDEX IF NOT EXISTS events_city_date_idx ON events (city, date);
ALTER TABLE event_prices ALTER COLUMN amount TYPE numeric(12,2) USING amount::numeric(12,2);
COMMIT;
