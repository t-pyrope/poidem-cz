import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(
  new URL("../lib/group-film-events.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2020,
  },
});
const { groupFilmEvents } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const film = { id: "film-1", title: "Film" };
const event = (id, overrides = {}) => ({
  id,
  city: "prague",
  filmId: film.id,
  film,
  date: new Date("2026-12-30T18:00:00Z"),
  prices: [],
  ...overrides,
});

test("groups the same film across venues and languages, retaining session links and prices", () => {
  const a = event("a", {
    address: "A",
    lang: "ru",
    link: "https://example.com/a",
    prices: [{ amount: 100 }],
  });
  const b = event("b", {
    address: "B",
    lang: "uk",
    link: "https://example.com/b",
    date: new Date("2026-12-30T20:00:00Z"),
  });
  const cards = groupFilmEvents([a, b]);
  assert.equal(cards.length, 1);
  assert.deepEqual(cards[0].sessions, [a, b]);
});
test("does not merge different films, cities, days, or unrelated events", () => {
  const records = [
    event("a"),
    event("b", { city: "brno" }),
    event("c", { date: new Date("2026-12-31T18:00:00Z") }),
    event("d", { filmId: "film-2", film: { ...film, id: "film-2" } }),
    event("e", { filmId: null, film: null }),
    event("f", { film: null }),
  ];
  assert.equal(groupFilmEvents(records).length, records.length);
});
test("sorts sessions without modifying input and keeps ordinary events in the feed", () => {
  const later = event("late", { date: new Date("2026-12-30T22:00:00Z") });
  const ordinary = event("ordinary", { filmId: null, film: null });
  const earlier = event("early");
  const input = [later, ordinary, earlier];
  const cards = groupFilmEvents(input);
  assert.deepEqual(
    cards[0].sessions.map((item) => item.id),
    ["early", "late"],
  );
  assert.equal(cards[0].event, earlier);
  assert.equal(cards[1].event, ordinary);
  assert.deepEqual(input, [later, ordinary, earlier]);
  assert.equal(groupFilmEvents([]).length, 0);
});
