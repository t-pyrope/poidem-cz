import { relations } from "drizzle-orm";
import {
  numeric,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const films = pgTable("films", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const filmSources = pgTable(
  "film_sources",
  {
    sourceKey: text("source_key").primaryKey(),
    filmId: uuid("film_id")
      .notNull()
      .references(() => films.id, { onDelete: "cascade" }),
  },
  (table) => [index("film_sources_film_id_idx").on(table.filmId)],
);

export const filmSourcesRelations = relations(filmSources, ({ one }) => ({
  film: one(films, { fields: [filmSources.filmId], references: [films.id] }),
}));

export const filmsRelations = relations(films, ({ many }) => ({
  events: many(events),
  sources: many(filmSources),
}));

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey(),
    title: text("title").notNull(),
    filmId: uuid("film_id").references(() => films.id, {
      onDelete: "set null",
    }),
    link: text("link").notNull(),
    date: timestamp("date").notNull(),
    tags: text("tags").array().notNull(),
    organization: text("organization"),
    organizer: text("organizer"),
    address: text("address").notNull(),
    city: text("city").notNull().default("prague"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    lang: text("lang").notNull().default("ru"),
    description: text("description").default(""),
    summary: text("summary"),
    participationInfo: text("participation_info"),
    sourceUrl: text("source_url"),
    performer: text("performer"),
    endDate: timestamp("end_date"),
    imageUrl: text("image_url"),
    organizerUrl: text("organizer_url"),
    eventStatus: text("event_status").notNull().default("EventScheduled"),
    sourceCheckedAt: timestamp("source_checked_at"),
    venueName: text("venue_name"),
    latitude: numeric("latitude", { precision: 9, scale: 6, mode: "number" }),
    longitude: numeric("longitude", { precision: 9, scale: 6, mode: "number" }),
    slug: varchar("slug", { length: 8 }).notNull().unique(),
  },
  (table) => [
    index("events_city_date_idx").on(table.city, table.date),
    index("events_film_id_idx").on(table.filmId),
  ],
);

export const eventPrices = pgTable("event_prices", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  label: text("label").notNull(), // "adult", "student", "senior"
  validFrom: timestamp("valid_from", { withTimezone: true }),
  availability: text("availability", {
    enum: ["InStock", "SoldOut", "PreOrder"],
  }),
  amount: numeric("amount", {
    precision: 12,
    scale: 2,
    mode: "number",
  }).notNull(),
});

export const eventsRelations = relations(events, ({ many, one }) => ({
  film: one(films, { fields: [events.filmId], references: [films.id] }),
  prices: many(eventPrices),
}));

export const eventPricesRelations = relations(eventPrices, ({ one }) => ({
  event: one(events, {
    fields: [eventPrices.eventId],
    references: [events.id],
  }),
}));

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").unique(),
  password: text("password"),
  role: userRoleEnum("role").notNull().default("user"),
});

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
  },
  (table) => [
    uniqueIndex("accounts_provider_provider_account_id_unique").on(
      table.provider,
      table.providerAccountId,
    ),
  ],
);
