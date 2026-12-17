import type { City } from "@/lib/cities";

const languageNames: Record<string, string> = {
  ru: "Русский",
  uk: "Українська",
  cs: "Čeština",
  en: "English",
  sk: "Slovenčina",
  pl: "Polski",
  und: "Уточняется",
  "ru/uk": "Русский / українська по запросу",
};

export function getEventLanguageName(language: string) {
  return languageNames[language] ?? language;
}

export function matchesEventLanguage(language: string, selected: string) {
  return language.split("/").includes(selected);
}

export function getFilterLanguages(country: City["country"]) {
  const localLanguage = { cz: "cs", pl: "pl", sk: "sk" }[country];
  return [
    { value: "ru", label: "Русский" },
    { value: "uk", label: "Украинский" },
    { value: "cs", label: "Чешский" },
    { value: "en", label: "Английский" },
    { value: "sk", label: "Словацкий" },
    { value: "pl", label: "Польский" },
    { value: "und", label: "Язык уточняется" },
  ].filter(
    ({ value }) =>
      !["cs", "sk", "pl"].includes(value) || value === localLanguage,
  );
}
