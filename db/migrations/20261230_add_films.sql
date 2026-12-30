BEGIN;
CREATE TABLE IF NOT EXISTS films (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  created_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE events ADD COLUMN IF NOT EXISTS film_id uuid;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'events'::regclass AND conname = 'events_film_id_films_id_fk'
  ) THEN
    ALTER TABLE events ADD CONSTRAINT events_film_id_films_id_fk
      FOREIGN KEY (film_id) REFERENCES films(id) ON DELETE SET NULL;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS events_film_id_idx ON events(film_id);
COMMIT;
