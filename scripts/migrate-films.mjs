import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import pg from "pg";
nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
});
try {
  for (const migration of [
    "20261230_add_films.sql",
    "20261230_add_film_sources.sql",
  ]) {
    const sql = await readFile(
      new URL(`../db/migrations/${migration}`, import.meta.url),
      "utf8",
    );
    await pool.query(sql);
  }
  console.log("Films migration completed.");
} finally {
  await pool.end();
}
