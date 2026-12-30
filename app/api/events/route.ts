import { rateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { events, eventPrices, users } from "@/db/schema";
import { eventSchema } from "@/lib/validation";
import { randomBytes, randomUUID } from "node:crypto";
import { sendNewEventEmail } from "@/lib/email/event";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    if (!(await rateLimit(`events:${ip}`, 10, 60))) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { session } = await getUser();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
    });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const parsed = eventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const data = parsed.data;
    const id = randomUUID();

    if (user.role === "admin") {
      await db.transaction(async (tx) => {
        await tx.insert(events).values({
          id,
          slug: randomBytes(6).toString("base64url"),
          title: data.title,
          filmId: data.filmId ?? null,
          city: data.city,
          tags: data.tags,
          link: data.link,
          date: new Date(data.date),
          organization: data.organization.trim() || null,
          organizer: data.organizer.trim() || null,
          address: data.address,
          lang: data.lang,
          summary: data.summary?.trim() || null,
          description: data.description?.trim() || "",
          participationInfo: data.participationInfo?.trim() || null,
        });
        const prices = [
          ...(data.minPrice !== undefined
            ? [
                {
                  label: data.maxPrice === data.minPrice ? "" : "От",
                  amount: data.minPrice,
                },
              ]
            : []),
          ...(data.maxPrice !== undefined && data.maxPrice !== data.minPrice
            ? [
                {
                  label: "До",
                  amount: data.maxPrice,
                },
              ]
            : []),
        ];
        if (prices.length)
          await tx.insert(eventPrices).values(
            prices.map((price) => ({
              ...price,
              id: randomUUID(),
              eventId: id,
            })),
          );
      });
    } else {
      await sendNewEventEmail(data, user);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
