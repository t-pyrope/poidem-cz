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
