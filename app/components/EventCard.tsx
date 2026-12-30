import { getEventLanguageName } from "@/lib/event-languages";
import { getCity, formatPrice, formatPriceRange } from "@/lib/cities";
import { getTagPath } from "@/lib/event-tags";
import { EventWithPrices, Film, Tag } from "@/app/types";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { FaMapMarkerAlt } from "react-icons/fa";
import { FaMoneyBillAlt } from "react-icons/fa";
import "dayjs/locale/ru";

import styles from "./EventCard.module.css";
import { getTagName } from "@/app/utils";
import { Button } from "@mui/material";
import { AccessTime, Business, Person } from "@mui/icons-material";
import LanguageIcon from "@mui/icons-material/Language";
import Link from "next/link";
import { GoToEventButton } from "@/app/components/GoToEventButton";

dayjs.extend(utc);

const monthsDative = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

export const EventCard = ({
  eventItem,
  index,
  film,
  sessions,
}: {
  eventItem: EventWithPrices;
  index: number;
  film?: Film | null;
  sessions?: EventWithPrices[];
}) => {
  // Preserve the database timestamp without applying the server's timezone.
  const city = getCity(eventItem.city);
  const date = dayjs.utc(eventItem.date).locale("ru");
  const dayOfWeek = date.format("dddd");
  const hasMultipleSessions = (sessions?.length ?? 0) > 1;
  const prices = (
    sessions
      ? sessions.every((session) => session.prices.length > 0)
        ? sessions.flatMap((session) => session.prices)
        : []
      : [...eventItem.prices]
  ).sort((a, b) => a.amount - b.amount);
  const address = sessions?.some(
    (session) => session.address !== eventItem.address,
  )
    ? city.name
    : eventItem.address;
  const language = sessions
    ? [
        ...new Set(
          sessions.map((session) => getEventLanguageName(session.lang)),
        ),
      ].join(" / ")
    : getEventLanguageName(eventItem.lang);

  let priceMessage = "Стоимость уточняется";

  if (prices.length === 1) {
    priceMessage = !prices[0]?.amount
      ? "Бесплатно"
      : `${["От", "До"].includes(prices[0].label) ? `${prices[0].label} ` : ""}${formatPrice(prices[0].amount, city)}`;
  } else if (prices.length > 1) {
    priceMessage = formatPriceRange(
      prices[0].amount,
      prices.at(-1)!.amount,
      city,
    );
  }

  const organizer =
    eventItem.organization?.trim() || eventItem.organizer?.trim();
  const isOrganization = !!eventItem.organization?.trim();

  const time = date.format("HH:mm");
  const timeMessage = hasMultipleSessions
    ? `Сеансы: ${sessions!.length}`
    : time === "00:00"
      ? "Время уточняется"
      : time;

  return (
    <article
      key={eventItem.title}
      className={styles.ticket}
      style={{ animationDelay: `${0.05 + index * 0.07}s` }}
    >
      <div className={styles.stub}>
        <span className={styles.day}>{date.format("D")}</span>
        <span className={styles.month}>{monthsDative[date.month()]}</span>
        <span className={styles.dayOfWeek}>({dayOfWeek})</span>
      </div>

      <div className={styles.perf} />

      <div className={styles.details}>
        <div className={styles.tags}>
          {eventItem.tags.map((tag) =>
            getTagPath(tag, city) ? (
              <Link
                href={getTagPath(tag, city)!}
                className={styles.tag}
                key={tag}
              >
                {getTagName(tag as Tag)}
              </Link>
            ) : (
              <span className={styles.tag} key={tag}>
                {getTagName(tag as Tag)}
              </span>
            ),
          )}
        </div>

        <h3 className={styles.detailsTitle}>
          <Link href={`/events/${eventItem.slug}`} className={styles.eventLink}>
            {film?.title ?? eventItem.title}
          </Link>
        </h3>
        <span className={styles.meta}>
          {address?.trim() && (
            <span>
              <FaMapMarkerAlt />
              {address}{" "}
            </span>
          )}
          {organizer && (
            <span>
              (
              {isOrganization ? (
                <Business fontSize="inherit" sx={{ marginBottom: "3px" }} />
              ) : (
                <Person fontSize="inherit" sx={{ marginBottom: "3px" }} />
              )}{" "}
              {organizer})
            </span>
          )}{" "}
          <AccessTime sx={{ width: 16, height: 16 }} />
          <span>{timeMessage}</span>{" "}
          <LanguageIcon sx={{ width: 16, height: 16 }} />
          <span>{language}</span>
        </span>
        <div className={styles.priceRow}>
          <span className={styles.meta}>
            <FaMoneyBillAlt />
            {priceMessage}
          </span>
          <Link href={`/events/${eventItem.slug}`} className={styles.moreLink}>
            Подробнее <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className={styles.linkSection}>
        {hasMultipleSessions ? (
          <Button
            href={`/events/${eventItem.slug}#screenings`}
            variant="contained"
          >
            Выбрать время
          </Button>
        ) : (
          <GoToEventButton link={eventItem.link} />
        )}
      </div>
    </article>
  );
};
