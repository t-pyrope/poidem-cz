"use client";

import { matchesEventLanguage } from "@/lib/event-languages";
import { useSearchParams } from "next/navigation";

import { EventItem, Tag } from "@/app/types";
import { getTagName } from "@/app/utils";

import styles from "./Filters.module.css";
import { Select } from "../Select";
import { DateFilter } from "@/app/components/Filters/DateFilter";
import { useUpdateParams } from "@/app/components/Filters/utils";

export const Filters = ({
  events,
  showDateFilter = true,
  showCategoryFilter = true,
}: {
  events: EventItem[];
  showDateFilter?: boolean;
  showCategoryFilter?: boolean;
}) => {
  const searchParams = useSearchParams();
  const { updateParams } = useUpdateParams();

  const activeCategory = searchParams.get("category");
  const activeOrganization = searchParams.get("organization");
  const activeLang = searchParams.get("lang") ?? "";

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
    <div className={styles.cats}>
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
        options={[
          { value: "ru", label: "Русский" },
          { value: "uk", label: "Украинский" },
          { value: "cs", label: "Чешский" },
          { value: "en", label: "Английский" },
          { value: "sk", label: "Словацкий" },
          { value: "pl", label: "Польский" },
          { value: "und", label: "Язык уточняется" },
        ].map(({ value, label }) => ({
          value,
          label: `${label} (${events.filter((event) => matchesEventLanguage(event.lang, value)).length})`,
        }))}
        value={activeLang}
      />
    </div>
  );
};
