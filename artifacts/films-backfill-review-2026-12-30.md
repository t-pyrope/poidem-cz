# Film linking verification — 2026-12-30

## Data migration

- Before: 0 films, 0 linked events; Prague `/today` rendered 13 ordinary cards.
- Created 6 reviewed films and 8 explicit provider source mappings.
- Linked 198 existing screenings. Repeated backfill: 0 new links, 198 already linked,
  5 excluded, no duplicate films.
- No existing event title, description, booking link, price or date was changed.
- Five historical screenings were excluded because their source film page redirects
  to `https://www.cinemacity.sk/404` with HTTP 404. They remain unlinked.
- Other film-tagged events, including independent screenings, quizzes and festivals,
  were not inferred to belong to one of these six films.

## Source and booking checks

Detailed evidence: `film-link-verification-2026-12-30.json`.

Checked 203 candidate events, 127 distinct original source/booking URLs and 9
underlying film documents. Eight film documents returned the intended film;
one redirected to 404. Shared documents were fetched once; every original URL
and booking fragment was checked and recorded. No mismatches between the film/date
in a booking fragment and its event were found.

For upcoming hash-based booking routes, checked 49 provider schedule API requests:
124 screenings matched the exact film and local date/time; 5 earlier screenings
on December 30 were absent from the current API schedule and remain unverified at
the session level. Two upcoming URLs lead to a film page without a selected
screening and therefore have film-page verification only. Historical schedules
were not checked. Checkout availability and payment were not tested.

Public source titles and existing event titles were sent to a separate ChatGPT
chat for editorial review. The returned six titles were checked against those
facts before saving; no film descriptions were generated.
Editorial conversation: https://chatgpt.com/c/6b351d69-8454-83eb-ad11-8e0cf6846545

## Runtime verification

Both `http://127.0.0.1:3100/today` and `https://poidem.cz/today` returned HTTP 200
and rendered four cards after backfill:

- Мстители: Судный день — 6 screenings.
- Джуманджи: Большой побег — 5 screenings.
- Довженко. Перший погляд — ordinary event card.
- Женская встреча с психологом: итоги года и новые начинания — ordinary event card.

Checked the local and production pages in Chrome: the film cards show individual
screening times, venues, languages, prices, detail links and source/booking links.

The database integration check inserts temporary screening rows without `film_id`
and confirms automatic linking from registered provider identities, including
booking URLs on separate hosts. It also checks that unknown identities and
non-film events are not inferred from titles, and conflicting identities fail.
All temporary rows are rolled back; none are published.

Validation passed: grouping unit tests, database integration tests, TypeScript,
ESLint on changed JavaScript/TypeScript files, production build and diff checks.
