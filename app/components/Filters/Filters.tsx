"use client";

import {
  getFilterLanguages,
  matchesEventLanguage,
} from "@/lib/event-languages";
import type { City } from "@/lib/cities";
import { useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { FiChevronDown, FiSliders } from "react-icons/fi";

import { EventItem, Tag } from "@/app/types";
import { getTagName } from "@/app/utils";

import styles from "./Filters.module.css";
import { Select } from "../Select";
import { DateFilter } from "@/app/components/Filters/DateFilter";
import { useUpdateParams } from "@/app/components/Filters/utils";

export const Filters = ({
  events,
  country,
  showDateFilter = true,
  showCategoryFilter = true,
}: {
  events: EventItem[];
  country: City["country"];
  showDateFilter?: boolean;
  showCategoryFilter?: boolean;
}) => {
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { updateParams } = useUpdateParams();

  const activeCategory = searchParams.get("category");
  const activeOrganization = searchParams.get("organization");
  const activeLang = searchParams.get("lang") ?? "";
  const activeFilterCount = [
    showCategoryFilter && activeCategory,
    activeOrganization,
    showDateFilter && (searchParams.get("from") || searchParams.get("to")),
    activeLang,
    searchParams.get("free") === "1",
  ].filter(Boolean).length;

  const closeFilters = () => {
    setFiltersOpen(false);
    toggleRef.current?.focus();
  };

  const organizations = [
    ...new Set(
      events
        .map((event) => event.organization)
        .filter((org): org is string => !!org),
    ),
  ]
    .sort((a, b) => a.localeCompare(b))
    .map((org) => ({
      value: org,
      label: `${org} (${events.filter((event) => event.organization === org).length})`,
    }));

  const categories = events
    .reduce(
      (acc, next) => {
        const newCategories = next.tags.filter(
          (tag) => !acc.find((oldCategory) => oldCategory.categoryName === tag),
        );

        return [
          ...acc.map((oldCategory) =>
            next.tags.includes(oldCategory.categoryName)
              ? { ...oldCategory, count: oldCategory.count + 1 }
              : oldCategory,
          ),
          ...newCategories.map((categoryName) => ({
            categoryName,
            count: 1,
          })),
        ];
      },
      [] as { categoryName: string; count: number }[],
    )
    .sort((a, b) => b.count - a.count)
    .map((cat) => ({
      value: cat.categoryName,
      label: `${getTagName(cat.categoryName as Tag)} (${cat.count})`,
    }));

  const handleCategoryChange = (category: string) => {
    updateParams({ category });
  };

  const handleOrganizationChange = (organization: string) => {
    updateParams({ organization });
  };

  const handleLangChange = (lang: string) => {
    updateParams({ lang });
  };

  return (
    <div className={styles.filters}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-expanded={filtersOpen}
        aria-controls={panelId}
        onClick={() => setFiltersOpen((open) => !open)}
      >
        <span className={styles.toggleLabel}>
          <FiSliders aria-hidden="true" />
          Фильтры
        </span>
        <span className={styles.toggleEnd}>
          {activeFilterCount > 0 && (
            <span
              className={styles.badge}
              aria-label={`Выбрано: ${activeFilterCount}`}
            >
              {activeFilterCount}
            </span>
          )}
          <FiChevronDown aria-hidden="true" />
        </span>
      </button>
      <div
        id={panelId}
        className={`${styles.cats} ${filtersOpen ? styles.open : ""}`}
        role="region"
        aria-label="Фильтры событий"
        onKeyDown={(event) => {
          if (event.key === "Escape" && filtersOpen) {
            event.stopPropagation();
            closeFilters();
          }
        }}
      >
        {showCategoryFilter && (
          <Select
            ariaLabel="Категория"
            emptyOptionLabel="Все категории"
            value={activeCategory ?? ""}
            options={categories}
            onChange={handleCategoryChange}
          />
        )}

        <Select
          ariaLabel="Организатор"
          emptyOptionLabel="Все организаторы"
          value={activeOrganization ?? ""}
          options={organizations}
          onChange={handleOrganizationChange}
        />

        {showDateFilter && <DateFilter events={events} />}

        <Select
          ariaLabel="Язык"
          emptyOptionLabel="Все языки"
          onChange={handleLangChange}
          options={getFilterLanguages(country).map(({ value, label }) => ({
            value,
            label: `${label} (${events.filter((event) => matchesEventLanguage(event.lang, value)).length})`,
          }))}
          value={activeLang}
        />
        <button type="button" className={styles.done} onClick={closeFilters}>
          Готово
        </button>
      </div>
    </div>
  );
};
