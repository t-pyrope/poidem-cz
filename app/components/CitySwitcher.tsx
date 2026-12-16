"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiChevronDown } from "react-icons/fi";
import styles from "./Select.module.css";
import { cities, cityPath, type City } from "@/lib/cities";
import { getTagPage, getTagPath } from "@/lib/event-tags";

export function CitySwitcher({ city }: { city: City }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    try {
      localStorage.setItem("poidem-city", city.id);
    } catch {
      /* Storage may be disabled. */
    }
  }, [city.id]);
  const href = (target: City) => {
    const section = pathname.startsWith("/events/")
      ? decodeURIComponent(pathname.slice(8))
      : pathname.slice(city.path === "/" ? 1 : city.path.length + 1);
    const tag = getTagPage(section);
    const path = tag
      ? getTagPath(tag.tag, target)!
      : ["today", "tomorrow", "weekend"].includes(section)
        ? cityPath(target, section)
        : target.path;
    const query = new URLSearchParams();
    for (const key of ["category", "lang", "free", "from", "to"]) {
      const value = params.get(key);
      if (value) query.set(key, value);
    }
    return `${path}${query.size ? `?${query}` : ""}`;
  };
  return (
    <div className={styles.wrapper}>
      <select
        aria-label="Выбрать город"
        className={styles.select}
        value={city.id}
        onChange={(event) => {
          const target = cities.find((item) => item.id === event.target.value);
          if (target) router.push(href(target));
        }}
      >
        {["Чехия", "Словакия", "Польша"].map((country) => (
          <optgroup key={country} label={country}>
            {cities
              .filter((item) => item.countryName === country)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <FiChevronDown aria-hidden="true" className={styles.icon} />
    </div>
  );
}
