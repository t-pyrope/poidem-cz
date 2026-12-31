import { getEventLanguageName } from "@/lib/event-languages";
import { getCity, formatPrice } from "@/lib/cities";
import Link from "next/link";
import { getTagPath, getLegacyTagPath } from "@/lib/event-tags";
import { getTagPage } from "@/lib/event-tags";
import { siteUrl, eventPageMetadata } from "@/lib/seo";
import {
  EventsPage,
  type EventSearchParams,
} from "@/app/components/EventsPage";
import { notFound, permanentRedirect } from "next/navigation";
import { Button } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { FiCalendar, FiMapPin, FiClock } from "react-icons/fi";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import "dayjs/locale/ru";
import { db } from "@/lib/db";
import { AppHeader } from "@/app/components/AppHeader";
import { AppFooter } from "@/app/components/AppFooter";
import { getTagName } from "@/app/utils";
import { Tag } from "@/app/types";
import homeStyles from "@/app/page.module.css";
import cardStyles from "@/app/components/EventCard.module.css";
import styles from "./page.module.css";
import { GoToEventButton } from "@/app/components/GoToEventButton";
import { cache } from "react";

export const dynamic = "force-dynamic";

// Deduplicate within one render, without retaining deleted events across requests.
const getEvent = cache(async (slug: string) => {
  const event = await db.query.events.findFirst({
    where: (events, { eq }) => eq(events.slug, slug),
    with: { prices: true },
  });
  if (!event) notFound();
  return event;
});

dayjs.extend(utc);
dayjs.extend(timezone);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const legacyPath = getLegacyTagPath(slug);
  if (legacyPath) permanentRedirect(legacyPath);
  const category = getTagPage(slug);
  if (category)
    return eventPageMetadata(
      category.path,
      `${category.title} — Пойдём`,
      category.description,
    );
  const event = await getEvent(slug);
  return eventPageMetadata(
    `/events/${encodeURIComponent(event.slug)}`,
    `${event.title} — Пойдём`,
    event.summary?.trim() ||
      event.description?.trim().slice(0, 180) ||
      event.title,
  );
}

export default async function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<EventSearchParams>;
}) {
  const { slug } = await params;
  const legacyPath = getLegacyTagPath(slug);
  if (legacyPath) permanentRedirect(legacyPath);
  const category = getTagPage(slug);
  if (category)
    return <EventsPage tagPage={category} searchParams={searchParams} />;

  const event = await getEvent(slug);

  const city = getCity(event.city);
  const date = dayjs.utc(event.date).locale("ru");
  const time = date.format("HH:mm");
  const timeMessage = time === "00:00" ? "Время уточняется" : time;
  // Without an end time, keep today's event active through the local day.
  const localNow = dayjs.utc(dayjs().tz(city.timeZone).format("YYYY-MM-DDTHH:mm:ss"));
  const isPast = localNow.isAfter(
    event.endDate ? dayjs.utc(event.endDate) : date.endOf("day"),
  );
  const prices = [...event.prices].sort((a, b) => a.amount - b.amount);
  const screenings = event.filmId
    ? await db.query.events.findMany({
        where: (events, { and, eq, gte, lt }) =>
          and(
            eq(events.filmId, event.filmId!),
            eq(events.city, event.city),
            gte(events.date, date.startOf("day").toDate()),
            lt(events.date, date.startOf("day").add(1, "day").toDate()),
          ),
        orderBy: (events, { asc }) => asc(events.date),
        with: { prices: true },
      })
    : [];

  const mapQuery = `${event.address}, ${city.name}`;
  const hasCoordinates = event.latitude != null && event.longitude != null;
  const hasExactAddress = /\d/.test(event.address);
  const mapLocation = hasCoordinates
    ? `${event.latitude},${event.longitude}`
    : mapQuery;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapLocation)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description:
      event.summary?.trim() || event.description?.trim() || undefined,
    url: new URL(`/events/${event.slug}`, siteUrl).href,
    eventStatus: `https://schema.org/${event.eventStatus}`,
    image: event.imageUrl || undefined,
    endDate: event.endDate
      ? dayjs
          .tz(
            dayjs.utc(event.endDate).format("YYYY-MM-DDTHH:mm:ss"),
            city.timeZone,
          )
          .format()
      : undefined,
    performer: event.performer?.trim()
      ? { "@type": "Person", name: event.performer.trim() }
      : undefined,
    startDate:
      time === "00:00"
        ? date.format("YYYY-MM-DD")
        : dayjs.tz(date.format("YYYY-MM-DDTHH:mm:ss"), city.timeZone).format(),
    inLanguage: event.lang === "und" ? undefined : event.lang.split("/"),
    location: {
      "@type": "Place",
      name: event.venueName || event.address,
      address: {
        "@type": "PostalAddress",
        streetAddress: hasExactAddress ? event.address : undefined,
        addressLocality: city.name,
        addressCountry: city.country.toUpperCase(),
      },
      ...(hasCoordinates
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: event.latitude,
              longitude: event.longitude,
            },
          }
        : {}),
    },
    ...(event.organization || event.organizer
      ? {
          organizer: {
            "@type": event.organization ? "Organization" : "Person",
            name: event.organization || event.organizer,
            url: event.organizerUrl || undefined,
          },
        }
      : {}),
    ...(prices.length
      ? {
          offers: prices.map((price) => ({
            "@type": "Offer",
            price: price.amount,
            priceCurrency: city.currency,
            validFrom: price.validFrom?.toISOString(),
            availability: price.availability
              ? `https://schema.org/${price.availability}`
              : undefined,
            url: event.link,
          })),
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <AppHeader city={city} />
      <main className={homeStyles.page}>
        <section
          className={`${homeStyles.hero} ${styles.hero}${isPast ? ` ${styles.pastHero}` : ""}`}
          data-event-past={isPast}
        >
          <span aria-hidden="true" className={`${homeStyles.lampDot} ${homeStyles.dot1}`} />
          <span aria-hidden="true" className={`${homeStyles.lampDot} ${homeStyles.dot2}`} />
          <span aria-hidden="true" className={`${homeStyles.lampDot} ${homeStyles.dot3}`} />
          <span aria-hidden="true" className={`${homeStyles.lampDot} ${homeStyles.dot4}`} />
          <div className={homeStyles.wrap}>
            <div className={styles.back}>
              <Button
                href={city.path}
                variant="outlined"
                startIcon={<ArrowBack />}
              >
                Назад
              </Button>
            </div>
            <div className={cardStyles.tags}>
              {event.tags.map((tag) =>
                getTagPath(tag, city) ? (
                  <Link
                    href={getTagPath(tag, city)!}
                    className={cardStyles.tag}
                    key={tag}
                  >
                    {getTagName(tag as Tag)}
                  </Link>
                ) : (
                  <span className={cardStyles.tag} key={tag}>
                    {getTagName(tag as Tag)}
                  </span>
                ),
              )}
            </div>
            <h1 className={`${homeStyles.h1} ${styles.title}`}>
              {event.title}
              {isPast && <> <span className={styles.pastLabel}>Мероприятие завершилось</span></>}
            </h1>
            {event.summary?.trim() && (
              <p className={styles.summary}>{event.summary}</p>
            )}
            <div className={styles.eventSummary}>
              <div className={styles.summaryItem}>
                <FiCalendar aria-hidden="true" />
                <div>
                  <time dateTime={date.format("YYYY-MM-DDTHH:mm:ss")}>
                    {date.format("D MMMM YYYY")}
                  </time>
                  <span>{date.format("dddd")} · {timeMessage}</span>
                </div>
              </div>
              <div className={styles.summaryItem}>
                <FiMapPin aria-hidden="true" />
                <div>
                  {event.venueName?.trim() && <p>{event.venueName}</p>}
                  <span>{city.name}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className={`${homeStyles.wrap} ${styles.content}`}>
          <div className={styles.body}>
            {event.description?.trim() && (
              <section aria-labelledby="description-title">
                <h2 id="description-title" className={styles.heading}>
                  О мероприятии
                </h2>
                <p className={styles.description}>
                  {event.description?.trim() || "Описание пока не добавлено."}
                </p>
              </section>
            )}
            {event.participationInfo?.trim() && (
              <section aria-labelledby="participation-title">
                <h2 id="participation-title" className={styles.heading}>
                  Участие и запись
                </h2>
                <p className={styles.description}>{event.participationInfo}</p>
              </section>
            )}
            <section aria-labelledby="venue-title">
              <h2 id="venue-title" className={styles.heading}>
                Место проведения
              </h2>
              {event.venueName?.trim() &&
                !event.address.trim().toLocaleLowerCase().includes(
                  event.venueName.trim().toLocaleLowerCase(),
                ) && <p className={styles.venue}>{event.venueName}</p>}
              <p className={styles.description}>{event.address}</p>
              {(hasCoordinates || hasExactAddress) && (
                <>
                  <iframe
                    className={styles.map}
                    title={`Карта: ${event.venueName || event.address}`}
                    src={`${mapUrl}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <a
                    className={styles.textLink}
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Построить маршрут
                  </a>
                </>
              )}
            </section>
            <nav aria-label="Другие мероприятия">
              <h2 className={styles.heading}>Ещё мероприятия {city.inName}</h2>
              <Link className={styles.textLink} href={city.path}>
                Вся афиша {city.name}
              </Link>
            </nav>
          </div>
          <aside className={styles.panel}>
            <div className={styles.ticketBody}>
              <div className={styles.ticketDate}>
                <span>{date.format("D")}</span>
                <div>
                  {date.format("MMMM")}
                  <small>{date.format("YYYY · dddd")}</small>
                </div>
              </div>
              <div className={styles.ticketTime}>
                <FiClock aria-hidden="true" /> {timeMessage}
              </div>
              {screenings.length > 1 && (
                <section
                  id="screenings"
                  className={styles.screenings}
                  aria-labelledby="screenings-title"
                >
                  <h2 id="screenings-title" className={styles.heading}>
                    Выберите сеанс
                  </h2>
                  <ul className={styles.screeningList}>
                    {screenings.map((screening) => {
                      const screeningTime = dayjs
                        .utc(screening.date)
                        .format("HH:mm");
                      return (
                        <li key={screening.id}>
                          <Link
                            href={`/events/${screening.slug}#screenings`}
                            className={styles.screeningLink}
                            aria-current={
                              screening.id === event.id ? "page" : undefined
                            }
                            scroll={false}
                          >
                            <span className={styles.screeningTime}>
                              {screeningTime === "00:00"
                                ? "Время уточняется"
                                : screeningTime}
                            </span>
                            <span>
                              {screening.venueName || screening.address}
                            </span>
                            <span className={styles.screeningLanguage}>
                              {getEventLanguageName(screening.lang)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
              <dl className={styles.details}>
                {event.organization?.trim() && (
                  <div>
                    <dt>Организация</dt>
                    <dd>{event.organization}</dd>
                  </div>
                )}
                {event.organizer?.trim() && (
                  <div>
                    <dt>Организатор</dt>
                    <dd>{event.organizer}</dd>
                  </div>
                )}
                <div>
                  <dt>Язык</dt>
                  <dd>{getEventLanguageName(event.lang)}</dd>
                </div>
                <div>
                  <dt>Стоимость</dt>
                  <dd>
                    {prices.length ? (
                      <ul className={styles.prices}>
                        {prices.map((price) => (
                          <li key={price.id}>
                            {price.label?.trim() && price.label.trim().toLocaleLowerCase() !== "вход" && (
                              <span>{price.label}</span>
                            )}
                            <strong>{price.amount === 0
                              ? "Бесплатно"
                              : formatPrice(price.amount, city)}</strong>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "Стоимость уточняется"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <div className={styles.ticketAction}>
              <GoToEventButton link={event.link} />
            </div>
          </aside>
        </div>
      </main>
      <AppFooter city={city} />
    </>
  );
}
