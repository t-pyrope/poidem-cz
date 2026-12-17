import { readFile, writeFile } from "node:fs/promises";
import { randomUUID, randomBytes } from "node:crypto";
import nextEnv from "@next/env";
import pg from "pg";
nextEnv.loadEnvConfig(process.cwd());
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
});
const client = await pool.connect();
const result = [];
try {
  const items = JSON.parse(
    await readFile(
      new URL("../artifacts/events-proposed-2026-12-17.json", import.meta.url),
      "utf8",
    ),
  );
  await client.query("BEGIN");
  for (const { prices, ...event } of items) {
    const duplicate = await client.query(
      "SELECT slug FROM events WHERE city=$1 AND date=$2::timestamp AND (title=$3 OR link=$4)",
      [event.city, event.date, event.title, event.link],
    );
    if (duplicate.rows.length) {
      result.push({
        title: event.title,
        slug: duplicate.rows[0].slug,
        skipped: true,
      });
      continue;
    }
    const id = randomUUID();
    const slug = randomBytes(6).toString("base64url");
    const data = {
      id,
      slug,
      ...event,
      source_url: event.link,
      source_checked_at: null,
    };
    const columns = Object.keys(data);
    await client.query(
      `INSERT INTO events (${columns.join(",")}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(",")})`,
      Object.values(data),
    );
    for (const [label, amount] of prices)
      await client.query(
        "INSERT INTO event_prices (id,event_id,label,amount) VALUES ($1,$2,$3,$4)",
        [randomUUID(), id, label, amount],
      );
    result.push({
      title: event.title,
      slug,
      url: `https://poidem.cz/events/${slug}`,
    });
  }
  const rapid = await client.query(
    "SELECT id FROM events WHERE slug='31f07ffd' FOR UPDATE",
  );
  if (rapid.rows.length !== 1) throw new Error("Chess event not found");
  const id = rapid.rows[0].id;
  const existing = await client.query(
    "SELECT amount FROM event_prices WHERE event_id=$1",
    [id],
  );
  if (!existing.rows.length)
    await client.query(
      "INSERT INTO event_prices (id,event_id,label,amount) VALUES ($1,$2,'',$3)",
      [randomUUID(), id, 400],
    );
  else if (!existing.rows.every((row) => Number(row.amount) === 400))
    throw new Error("Unexpected existing chess prices; review required");
  await client.query("UPDATE events SET source_url=$1 WHERE id=$2", [
    "https://www.threads.com/@czechmate.blitz/post/DhAgQoqkREx",
    id,
  ]);
  await client.query("COMMIT");
  await writeFile(
    new URL("../artifacts/events-added-2026-12-17.json", import.meta.url),
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
