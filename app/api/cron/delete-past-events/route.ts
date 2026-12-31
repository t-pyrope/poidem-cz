import { db } from "@/lib/db";
import { deletePastEventsSql } from "@/lib/event-cleanup.mjs";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await db.execute(sql.raw(deletePastEventsSql));
    console.info("Past event cleanup completed", { deleted: result.rowCount });
    return Response.json({ deleted: result.rowCount });
  } catch (error) {
    console.error("Past event cleanup failed", error);
    return Response.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
