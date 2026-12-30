import type { EventWithFilm, Film } from "@/app/types";

export type EventCardGroup = {
  key: string;
  event: EventWithFilm;
  film: Film | null;
  sessions?: EventWithFilm[];
};

// Dates in this database represent local wall-clock time, encoded as UTC.
export function groupFilmEvents(events: EventWithFilm[]): EventCardGroup[] {
  const cards: EventCardGroup[] = [];
  const groups = new Map<string, EventCardGroup>();
  for (const event of events) {
    if (!event.filmId || !event.film) {
      cards.push({ key: event.id, event, film: null });
      continue;
    }
    const key = `${event.city}:${event.date.toISOString().slice(0, 10)}:${event.filmId}`;
    const existing = groups.get(key);
    if (existing) {
      existing.sessions!.push(event);
    } else {
      const card = { key, event, film: event.film, sessions: [event] };
      groups.set(key, card);
      cards.push(card);
    }
  }
  for (const card of cards) {
    card.sessions?.sort((a, b) => a.date.getTime() - b.date.getTime());
    if (card.sessions) card.event = card.sessions[0];
  }
  return cards;
}
