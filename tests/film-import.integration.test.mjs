import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import nextEnv from "@next/env";
import pg from "pg";

// Explicit opt-in: temporary test inserts are always rolled back.
nextEnv.loadEnvConfig(process.cwd());
const enabled = process.env.FILMS_DB_TEST === "1";
const films = JSON.parse(
  await readFile(
    new URL("../db/data/films-20261230.json", import.meta.url),
    "utf8",
  ),
);
const avengers = films[0];
const jumanji = films[1];
const source = "https://www.cinemacity.cz/films/avengers-doomsday-ukr/7879s2r1";

test(
  "database resolves films for imports without film_id",
  { skip: !enabled },
  async (t) => {
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 10000,
    });
    const client = await pool.connect();
    const insert = async ({
      title = avengers.title,
      link = source,
      sourceUrl = null,
      tags = ["film"],
      filmId = null,
    } = {}) => {
      const { rows } = await client.query(
        `INSERT INTO events (id,slug,title,link,source_url,date,tags,address,city,lang,film_id)
       VALUES ($1,$2,$3,$4,$5,'2027-01-01 18:00',$6,'Прага','prague','uk',$7)
       RETURNING id,film_id`,
        [
          randomUUID(),
          randomBytes(6).toString("base64url"),
          title,
          link,
          sourceUrl,
          tags,
          filmId,
        ],
      );
      return rows[0];
    };
    try {
      await client.query("BEGIN");
      await t.test(
        "normalizes provider host, film ID and booking fragments",
        async () => {
          const { rows } = await client.query(
            "SELECT film_source_key($1) AS key, film_source_key($2) AS spoof",
            [
              source + "#/buy-tickets-by-film?at=2027-01-01",
              "https://cinemacity.cz.evil.example/films/test/7879s2r1",
            ],
          );
          assert.equal(rows[0].key, "cinemacity.cz:7879s2r1");
          assert.equal(rows[0].spoof, null);
          assert.equal((await insert()).film_id, avengers.id);
        },
      );
      await t.test(
        "uses the verified source even when booking goes to another host",
        async () => {
          assert.equal(
            (
              await insert({
                sourceUrl: source,
                link: "https://tickets.cinemacity.cz/api/order/123",
              })
            ).film_id,
            avengers.id,
          );
        },
      );
      await t.test(
        "never infers identity from title or assigns films to non-cinema events",
        async () => {
          assert.equal(
            (await insert({ link: "https://example.com/unknown-film" }))
              .film_id,
            null,
          );
          assert.equal((await insert({ tags: ["quiz"] })).film_id, null);
        },
      );
      await t.test(
        "rejects conflicting source and booking identities",
        async () => {
          await client.query("SAVEPOINT conflict");
          await assert.rejects(
            insert({
              sourceUrl: source,
              link: "https://www.cinemacity.cz/films/jumanji-velky-utek-ukr/2366s3sx2",
            }),
            /Conflicting film identities/,
          );
          await client.query("ROLLBACK TO SAVEPOINT conflict");
        },
      );
      await t.test(
        "rejects an explicit film ID contradicting a verified source",
        async () => {
          await client.query("SAVEPOINT explicit_conflict");
          await assert.rejects(
            insert({ filmId: jumanji.id }),
            /Explicit film_id conflicts/,
          );
          await client.query("ROLLBACK TO SAVEPOINT explicit_conflict");
        },
      );
    } finally {
      await client.query("ROLLBACK");
      client.release();
      await pool.end();
    }
  },
);
