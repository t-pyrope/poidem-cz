import { getCity, type CityId } from "@/lib/cities";
import { cache } from "react";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/db/schema";
import { getEventPeriod } from "@/lib/event-period";

// Share counts within the render, without caching them across requests.
export const getEventCounts = cache(async (cityId: CityId = "prague") => {
  const city = getCity(cityId);
  const now = new Date();
  const periods = {
    today: getEventPeriod("today", now, city.timeZone),
    tomorrow: getEventPeriod("tomorrow", now, city.timeZone),
    weekend: getEventPeriod("weekend", now, city.timeZone),
  };
  const upcoming = await db
    .select({ tags: events.tags, date: events.date })
    .from(events)
    .where(
      and(eq(events.city, city.id), gte(events.date, periods.today.start)),
    );
  const counts = {
    total: upcoming.length,
    tags: {} as Record<string, number>,
    today: 0,
    tomorrow: 0,
    weekend: 0,
  };
  for (const event of upcoming) {
    for (const tag of new Set(event.tags)) {
      counts.tags[tag] = (counts.tags[tag] ?? 0) + 1;
    }
    for (const period of ["today", "tomorrow", "weekend"] as const) {
      if (
        event.date >= periods[period].start &&
        event.date < periods[period].end
      ) {
        counts[period]++;
      }
    }
  }
  return counts;
});
