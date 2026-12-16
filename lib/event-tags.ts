import { getCity, cityPath, type City } from "@/lib/cities";
import type { Tag } from "@/app/types";
import { getTagName } from "@/app/utils";

export const tagSlugs = {
  festival: "festival",
  workshop: "workshop",
  film: "film",
  performance: "performance",
  "komentovaná prohlídka": "komentovaná prohlídka",
  výstava: "výstava",
  diskuze: "diskuze",
  charita: "charita",
  děti: "děti",
  studenti: "studenti",
  lecture: "lecture",
  language: "language",
  sport: "sport",
  dance: "dance",
  music: "music",
  networking: "networking",
  meetup: "meetup",
  literature: "literature",
  quiz: "quiz",
  market: "market",
  food: "food",
  tour: "tour",
  conference: "conference",
  party: "party",
} satisfies Record<Tag, string>;

const legacySlugs: Record<string, Tag> = {
  "commented-tour": "komentovaná prohlídka",
  exhibition: "výstava",
  discussion: "diskuze",
  charity: "charita",
  kids: "děti",
  students: "studenti",
};

export function getLegacyTagPath(slug: string) {
  return Object.prototype.hasOwnProperty.call(legacySlugs, slug)
    ? getTagPath(legacySlugs[slug])
    : undefined;
}

export function getTagPage(slug: string, city: City = getCity("prague")) {
  let decodedSlug: string;
  try {
    decodedSlug = decodeURIComponent(slug).normalize("NFC");
  } catch {
    return undefined;
  }
  const tag = (Object.keys(tagSlugs) as Tag[]).find(
    (tag) => tagSlugs[tag] === decodedSlug,
  );
  if (!tag) return undefined;
  const name = getTagName(tag);
  return {
    tag,
    path: getTagPath(tag, city)!,
    name,
    title: `${name} ${city.inName}`,
    description: `${name} ${city.inName}: актуальные мероприятия с датами, адресами, временем и ценами. Выберите событие и спланируйте свой досуг с афишей «Пойдём».`,
  };
}

export function getTagPath(tag: string, city: City = getCity("prague")) {
  return Object.prototype.hasOwnProperty.call(tagSlugs, tag)
    ? city.id === "prague"
      ? `/events/${encodeURIComponent(tagSlugs[tag as Tag])}`
      : cityPath(city, encodeURIComponent(tagSlugs[tag as Tag]))
    : undefined;
}
