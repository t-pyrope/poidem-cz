import { matchesEventLanguage } from "@/lib/event-languages";
import { getCity, type City } from "@/lib/cities";
import { arrayContains } from "drizzle-orm";
import type { getTagPage } from "@/lib/event-tags";
import { Button } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import styles from "@/app/page.module.css";
import { db } from "@/lib/db";
import { groupFilmEvents } from "@/lib/group-film-events";
import { EventCard } from "@/app/components/EventCard";
import { Filters } from "@/app/components/Filters/Filters";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { getEventPeriod, type EventPeriod } from "@/lib/event-period";

import { AppHeader } from "@/app/components/AppHeader";
import { AppFooter } from "@/app/components/AppFooter";
import { QuickFilters } from "@/app/components/QuickFilters";
import { LoadMoreEvents } from "@/app/components/LoadMoreEvents";

dayjs.extend(utc);

export type EventSearchParams = {
  category?: string;
  organization?: string;
  from?: string;
  to?: string;
  lang?: string;
  free?: string;
  limit?: string;
};

export async function EventsPage({
  searchParams,
  period,
  tagPage,
  city = getCity("prague"),
}: {
  searchParams: Promise<EventSearchParams>;
  city?: City;
  period?: EventPeriod;
  tagPage?: NonNullable<ReturnType<typeof getTagPage>>;
}) {
  const params = await searchParams;

  const { category, organization, from, to, lang, free } = params;

  const now = new Date();
  const todayStart = getEventPeriod("today", now, city.timeZone).start;
  const range = period ? getEventPeriod(period, now, city.timeZone) : undefined;

  const events = await db.query.events.findMany({
    where: (events, { and, gte, lt, eq }) =>
      and(
        eq(events.city, city.id),
        gte(events.date, todayStart),
        range ? gte(events.date, range.start) : undefined,
        range ? lt(events.date, range.end) : undefined,
        tagPage ? arrayContains(events.tags, [tagPage.tag]) : undefined,
      ),
    orderBy: (events, { asc }) => asc(events.date),
    with: {
      prices: true,
      film: true,
    },
  });
  const today = dayjs.utc(todayStart);

  const eventsToDisplay = events.filter((event) => {
    const eventDate = dayjs.utc(event.date);

    const afterFrom =
      !!range || !eventDate.isBefore(from ? dayjs.utc(from) : today, "day");
    const beforeTo = !!range || !to || !eventDate.isAfter(dayjs.utc(to), "day");

    return (
      (!category || !!tagPage || event.tags.includes(category)) &&
      (!organization || event.organization === organization) &&
      (!lang || matchesEventLanguage(event.lang, lang)) &&
      (free !== "1" ||
        (event.prices.length > 0 &&
          event.prices.every((price) => price.amount === 0))) &&
      afterFrom &&
      beforeTo
    );
  });

  const requestedLimit = Number(params.limit);
  const limit =
    Number.isSafeInteger(requestedLimit) && requestedLimit >= 15
      ? requestedLimit
      : 15;
  const cards = groupFilmEvents(eventsToDisplay);
  const visibleEvents = cards.slice(0, limit);

  return (
    <>
      <AppHeader city={city} />
      <main className={styles.page}>
        <section className={styles.hero}>
          <span className={`${styles.lampDot} ${styles.dot1}`} />
          <span className={`${styles.lampDot} ${styles.dot2}`} />
          <span className={`${styles.lampDot} ${styles.dot3}`} />
          <span className={`${styles.lampDot} ${styles.dot4}`} />
          <div className={styles.wrap}>
            {(tagPage || period) && (
              <div className={styles.backLink}>
                <Button
                  href={city.path}
                  variant="outlined"
                  startIcon={<ArrowBack />}
                >
                  На главную
                </Button>
              </div>
            )}
            <div className={styles.eyebrow}>
              {(tagPage ? `${city.name} · ${tagPage.name}` : undefined) ??
                range?.eyebrow.replace("Прага", city.name) ??
                `${city.name}, каждый день`}
            </div>
            <h1 className={styles.h1}>
              {tagPage?.title ??
                range?.title.replace("в Праге", city.inName) ??
                `Пойдём — афиша мероприятий ${city.inName}`}
            </h1>
            <p className={styles.heroText}>
              {tagPage?.description ??
                range?.description ??
                "Встречи, выставки, концерты, спектакли и многое другое"}
            </p>
          </div>
        </section>

        <div className={styles.wrap}>
          <QuickFilters
            params={params}
            period={period}
            basePath={tagPage?.path ?? city.path}
            now={now}
          />
          <Filters
            events={events}
            country={city.country}
            showDateFilter={!period}
            showCategoryFilter={!tagPage}
          />
          <div className={styles.feed}>
            {visibleEvents.map((ev, i) => (
              <EventCard
                eventItem={ev.event}
                film={ev.film}
                sessions={ev.sessions}
                index={i % 15}
                key={ev.key}
              />
            ))}
            {eventsToDisplay.length === 0 && (
              <div role="status">
                <p>
                  Нет событий. Выберите другие даты или посмотрите афишу другого
                  города.
                </p>
              </div>
            )}
            {eventsToDisplay.length > 0 && (
              <div className={styles.pagination}>
                {visibleEvents.length < cards.length && (
                  <LoadMoreEvents
                    shown={visibleEvents.length}
                    total={cards.length}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <AppFooter city={city} />
    </>
  );
}
