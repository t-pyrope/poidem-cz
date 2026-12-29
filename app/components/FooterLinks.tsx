"use client";

import { cities, getCity, cityPath, type City } from "@/lib/cities";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Tag } from "@/app/types";
import { getTagName } from "@/app/utils";
import { getTagPath, tagSlugs } from "@/lib/event-tags";
import styles from "@/app/page.module.css";

export const FooterLinks = ({
  counts,
  city = getCity("prague"),
}: {
  city?: City;
  counts: {
    tags: Record<string, number>;
    today: number;
    tomorrow: number;
    weekend: number;
  };
}) => {
  const pathname = usePathname();
  const currentPage = (href: string) =>
    pathname === href || pathname === decodeURIComponent(href)
      ? ("page" as const)
      : undefined;

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <Link
          href={city.path}
          className={styles.footerBrand}
          aria-current={currentPage(city.path)}
        >
          Пойдём — афиша мероприятий {city.inName}
        </Link>
        <nav aria-label="Мероприятия по дням" className={styles.footerNav}>
          <Link
            href={cityPath(city, "today")}
            aria-current={currentPage(cityPath(city, "today"))}
          >
            Сегодня ({counts.today})
          </Link>
          <Link
            href={cityPath(city, "tomorrow")}
            aria-current={currentPage(cityPath(city, "tomorrow"))}
          >
            Завтра ({counts.tomorrow})
          </Link>
          <Link
            href={cityPath(city, "weekend")}
            aria-current={currentPage(cityPath(city, "weekend"))}
          >
            На выходных ({counts.weekend})
          </Link>
        </nav>
        <nav aria-labelledby="footer-categories-title">
          <h2 id="footer-categories-title" className={styles.footerHeading}>
            Категории мероприятий
          </h2>
          <ul className={styles.footerCategories}>
            {(Object.keys(tagSlugs) as Tag[])
              .filter((tag) => (counts.tags[tag] ?? 0) > 0)
              .map((tag) => (
                <li key={tag}>
                  <Link
                    href={getTagPath(tag, city)!}
                    aria-current={currentPage(getTagPath(tag, city)!)}
                  >
                    {getTagName(tag)} ({counts.tags[tag] ?? 0})
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
        <nav aria-label="Города" className={styles.footerNav}>
          {cities.map((other) => (
            <Link
              key={other.id}
              href={other.path}
              aria-current={currentPage(other.path)}
            >
              {other.name}
            </Link>
          ))}
        </nav>
        <div className={styles.footerCopyright}>
          © 2026 Alina Isachanka · Akkush s.r.o.
        </div>
      </div>
    </footer>
  );
};
