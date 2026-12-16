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
  const sql = await readFile(
    new URL("../db/migrations/20261216_add_event_city.sql", import.meta.url),
    "utf8",
  );
  await pool.query(sql);
  console.log("Event city and decimal price migration completed.");
} finally {
  await pool.end();
}
