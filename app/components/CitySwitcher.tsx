"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Menu, MenuItem, ListSubheader } from "@mui/material";
import { FiChevronDown } from "react-icons/fi";
import styles from "./Select.module.css";
import { cities, cityPath, type City } from "@/lib/cities";
import { getTagPage, getTagPath } from "@/lib/event-tags";

export function CitySwitcher({ city }: { city: City }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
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
    <>
      <div className={styles.wrapper}>
        <button
          type="button"
          aria-label={`Выбрать город: ${city.name}`}
          className={styles.select}
          aria-controls={anchor ? "city-menu" : undefined}
          aria-haspopup="menu"
          aria-expanded={!!anchor}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          {city.name}
        </button>
        <FiChevronDown aria-hidden="true" className={styles.icon} />
      </div>
      <Menu
        id="city-menu"
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
      >
        {["Чехия", "Словакия", "Польша"].flatMap((country) => [
          <ListSubheader key={country}>{country}</ListSubheader>,
          ...cities
            .filter((item) => item.countryName === country)
            .map((item) => (
              <MenuItem
                key={item.id}
                component={Link}
                href={href(item)}
                selected={item.id === city.id}
                onClick={() => setAnchor(null)}
              >
                {item.name}
              </MenuItem>
            )),
        ])}
      </Menu>
    </>
  );
}
