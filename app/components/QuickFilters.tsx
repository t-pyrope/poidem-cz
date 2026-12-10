import Link from "next/link";
import styles from "./QuickFilters.module.css";
import dayjs from "dayjs";
import { getEventPeriod, type EventPeriod } from "@/lib/event-period";
import type { EventSearchParams } from "./EventsPage";

export function QuickFilters({
  params,
  period,
  basePath = "/",
  now,
}: {
  params: EventSearchParams;
  period?: EventPeriod;
  basePath?: string;
  now: Date;
}) {
  const href = (changes: Partial<EventSearchParams>) => {
    const query = new URLSearchParams();
    const values = { ...params, ...changes };
    for (const key of [
      "category",
      "organization",
      "lang",
      "from",
      "to",
      "free",
    ] as const) {
      if (values[key]) query.set(key, values[key]);
    }
    return `${basePath}${query.size ? `?${query}` : ""}`;
  };
  const ranges = (["today", "tomorrow", "weekend"] as const).map((value) => {
    const range = getEventPeriod(value, now);
    return {
      value,
      from: dayjs.utc(range.start).format("YYYY-MM-DD"),
      to: dayjs.utc(range.end).subtract(1, "day").format("YYYY-MM-DD"),
    };
  });
  const activeRange = ranges.find((range) =>
    period
      ? range.value === period
      : params.from === range.from && params.to === range.to,
  );
  const currentRange = period
    ? ranges.find((range) => range.value === period)
    : undefined;
  const labels = { today: "Сегодня", tomorrow: "Завтра", weekend: "Выходные" };

  return (
    <nav className={styles.filters} aria-label="Быстрые фильтры">
      <Link
        href={href({ from: "", to: "" })}
        className={styles.chip}
        aria-current={
          !period && !params.from && !params.to ? "true" : undefined
        }
      >
        Все даты
      </Link>
      {ranges.map((range) => (
        <Link
          key={range.value}
          href={href(
            activeRange?.value === range.value
              ? { from: "", to: "" }
              : { from: range.from, to: range.to },
          )}
          className={styles.chip}
          aria-current={activeRange?.value === range.value ? "true" : undefined}
        >
          {labels[range.value]}
        </Link>
      ))}
      <Link
        href={href({
          ...(currentRange
            ? { from: currentRange.from, to: currentRange.to }
            : {}),
          free: params.free === "1" ? "" : "1",
        })}
        className={`${styles.chip} ${styles.free}`}
        aria-current={params.free === "1" ? "true" : undefined}
      >
        Бесплатно
      </Link>
    </nav>
  );
}
