import pg from "pg";
import nextEnv from "@next/env";
import { deletePastEventsSql } from "../lib/event-cleanup.mjs";

nextEnv.loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
  statement_timeout: 60_000,
});

try {
  const result = await pool.query(deletePastEventsSql);
  console.log(`Deleted ${result.rowCount} past events`);
} catch (error) {
  console.error("Failed to delete past events:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
