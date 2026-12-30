import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import pg from "pg";

nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const films = JSON.parse(
  await readFile(
    new URL("../db/data/films-20261230.json", import.meta.url),
    "utf8",
  ),
);
const report = JSON.parse(
  await readFile(
    new URL(
      "../artifacts/film-link-verification-2026-12-30.json",
      import.meta.url,
    ),
    "utf8",
  ),
);
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
});
const client = await pool.connect();
try {
  await client.query("BEGIN");
  for (const film of films) {
    await client.query(
      "INSERT INTO films (id,title) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING",
      [film.id, film.title],
    );
    for (const key of film.sources) {
      await client.query(
        "INSERT INTO film_sources (source_key,film_id) VALUES ($1,$2) ON CONFLICT (source_key) DO NOTHING",
        [key, film.id],
      );
      const { rows } = await client.query(
        "SELECT film_id FROM film_sources WHERE source_key=$1",
        [key],
      );
      if (rows[0].film_id !== film.id)
        throw new Error(`Conflicting film mapping: ${key}`);
    }
  }
  let linked = 0;
  let alreadyLinked = 0;
  let skipped = 0;
  for (const event of report.events) {
    if (
      event.source?.verification !== "verified" ||
      event.booking?.verification !== "verified" ||
      !event.bookingMatches
    ) {
      skipped++;
      continue;
    }
    const { rows } = await client.query(
      `SELECT e.film_id, s.film_id AS expected_film
       FROM events e JOIN film_sources s ON s.source_key=film_source_key(e.source_url)
       WHERE e.id=$1 AND e.source_url=$2 AND e.link=$3 AND 'film'=ANY(e.tags)
       FOR UPDATE OF e`,
      [event.id, event.sourceUrl, event.link],
    );
    if (rows.length !== 1)
      throw new Error(
        `Event changed or unmapped since verification: ${event.id}`,
      );
    if (rows[0].film_id) {
      if (rows[0].film_id !== rows[0].expected_film)
        throw new Error(`Event has conflicting film: ${event.id}`);
      alreadyLinked++;
      continue;
    }
    await client.query("UPDATE events SET film_id=$1 WHERE id=$2", [
      rows[0].expected_film,
      event.id,
    ]);
    linked++;
  }
  await client.query("COMMIT");
  console.log(
    JSON.stringify(
      { films: films.length, linked, alreadyLinked, skipped },
      null,
      2,
    ),
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
