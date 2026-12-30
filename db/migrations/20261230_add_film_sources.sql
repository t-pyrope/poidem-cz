BEGIN;
CREATE TABLE IF NOT EXISTS film_sources (
  source_key text PRIMARY KEY,
  film_id uuid NOT NULL REFERENCES films(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS film_sources_film_id_idx ON film_sources(film_id);

-- Only provider film identifiers are recognized. Event titles are never used.
CREATE OR REPLACE FUNCTION film_source_key(url text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  SELECT lower(parts[1] || ':' || parts[2])
  FROM regexp_match(url,
    '^https?://(?:www[.])?(cinemacity[.](?:cz|sk)|cinema-city[.]pl)/(?:films|filmy)/[^/?#]+/([a-z0-9]+)(?:[/?#]|$)',
    'i') AS match(parts);
$$;

CREATE OR REPLACE FUNCTION assign_event_film() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  matched_count integer;
  matched_film uuid;
BEGIN
  IF NOT ('film' = ANY(NEW.tags)) THEN RETURN NEW; END IF;

  SELECT count(DISTINCT film_id), min(film_id::text)::uuid
    INTO matched_count, matched_film
    FROM film_sources
    WHERE source_key IN (film_source_key(NEW.source_url), film_source_key(NEW.link));
  IF matched_count > 1 THEN
    RAISE EXCEPTION 'Conflicting film identities in event source and booking links';
  END IF;
  IF NEW.film_id IS NOT NULL AND matched_film IS NOT NULL AND NEW.film_id <> matched_film THEN
    RAISE EXCEPTION 'Explicit film_id conflicts with verified film source';
  END IF;
  IF NEW.film_id IS NULL THEN NEW.film_id := matched_film; END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS events_assign_film ON events;
CREATE TRIGGER events_assign_film
  BEFORE INSERT OR UPDATE OF source_url, link, tags ON events
  FOR EACH ROW EXECUTE FUNCTION assign_event_film();
COMMIT;
