import { InferSelectModel } from "drizzle-orm";
import { eventPrices, events, films, users } from "@/db/schema";

export type EventItem = InferSelectModel<typeof events>;

export type Price = InferSelectModel<typeof eventPrices>;

export type EventWithPrices = EventItem & {
  prices: Price[];
};

export type User = InferSelectModel<typeof users>;

export type Tag =
  | "festival"
  | "workshop"
  | "film"
  | "performance"
  | "komentovaná prohlídka"
  | "výstava"
  | "diskuze"
  | "charita"
  | "děti"
  | "studenti"
  | "lecture"
  | "language"
  | "sport"
  | "dance"
  | "music"
  | "networking"
  | "meetup"
  | "literature"
  | "quiz"
  | "market"
  | "food"
  | "tour"
  | "conference"
  | "party";

export type Film = InferSelectModel<typeof films>;
export type EventWithFilm = EventWithPrices & { film: Film | null };
