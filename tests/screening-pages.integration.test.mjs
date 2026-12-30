import assert from "node:assert/strict";
import { test } from "node:test";

// Run against a running application: SCREENING_TEST_URL=http://127.0.0.1:3101 node --test tests/screening-pages.integration.test.mjs
const base = process.env.SCREENING_TEST_URL;
const getPage = async (path) => {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, `Failed to render ${path}`);
  return response.text();
};
const scheduleLinks = (html) => {
  const section = html.match(
    /<section\b[^>]*id="screenings"[\s\S]*?<\/section>/,
  )?.[0];
  assert.ok(section, "Event page must contain the screening selector");
  return [
    ...section.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g),
  ].map(([markup, href]) => ({ markup, href }));
};

test(
  "compact film cards lead to a working screening selector",
  { skip: !base },
  async () => {
    const home = await getPage("/");
    const cards = [...home.matchAll(/<article\b[\s\S]*?<\/article>/g)].map(
      ([card]) => card,
    );
    const film = cards.find((card) => card.includes("Выбрать время"));
    assert.ok(film, "Expected a film with multiple screenings");
    assert.ok(!film.includes("<ul"), "Film card must remain compact");
    const destination = film.match(/href="([^"]+#screenings)"/)?.[1];
    assert.ok(destination, "Choose-time button must link to the event page");
    const original = await getPage(destination);
    const links = scheduleLinks(original);
    assert.ok(links.length > 1);
    assert.equal(
      links.filter((link) => link.markup.includes('aria-current="page"'))
        .length,
      1,
    );
    const alternative = links.find(
      (link) => !link.markup.includes('aria-current="page"'),
    );
    const selected = await getPage(alternative.href);
    const selectedLinks = scheduleLinks(selected);
    const current = selectedLinks.filter((link) =>
      link.markup.includes('aria-current="page"'),
    );
    assert.equal(current.length, 1);
    assert.equal(current[0].href, alternative.href);
    // Every selection is a separate event URL with its own structured event data.
    const getEvent = (html) =>
      JSON.parse(
        html.match(
          /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
        )[1],
      );
    assert.notEqual(getEvent(original).url, getEvent(selected).url);
    assert.equal(
      new URL(getEvent(selected).url).pathname,
      new URL(alternative.href, base).pathname,
    );
  },
);
