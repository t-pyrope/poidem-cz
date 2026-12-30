# Films and screenings

`films` stores the shared title and optional description of a film. Each screening
remains an `events` row with its own city, local date/time, venue, language,
booking link, prices and existing detail-page URL. `events.film_id` is a nullable
foreign key; deleting a film unlinks screenings without deleting them.

Run `npm run db:migrate:films` before deploying the application. The migration is
transactional and repeatable. It does not create films or associate existing events
by title: matching titles alone are not sufficient evidence of identity.

After verifying sources and booking links under AGENTS.md, create a film using
editorially approved text and register its source keys as described below.
Import scripts may insert the relationship directly; the authenticated admin event
creation API also accepts an optional UUID `filmId`. The public submission form
is unchanged. There is no film-management UI in this change.

The feed groups filtered screenings by film ID, city and local calendar day before
applying the card limit, using the original compact card layout. A “Выбрать время”
button opens the event detail page. That page lists screenings of the same film
in the same city and day; selecting a screening opens its detail URL and updates
the time, venue, language, prices, description and booking link together. Every
screening retains its own details and booking link. Unlinked events retain ordinary cards.
This behavior applies to all feeds using EventsPage, including today and tomorrow.

Verification: `node --test tests/group-film-events.test.mjs`, `npx tsc --noEmit`
and ESLint on changed files.

## Source registry and automatic import linking

Run `npm run db:migrate:films` and then `npm run db:backfill:films` to install the
registry and populate the reviewed films and existing screenings. Both commands
are repeatable; the backfill refuses conflicting mappings and changed source or
booking links. It uses the checked event manifest, not title matching. Existing
film descriptions and event copy are not rewritten.

`film_sources` maps provider-specific film keys (for example,
`cinemacity.cz:7879s2r1`) to films. Cross-country aliases are explicitly reviewed,
not inferred from a shared ID. The PostgreSQL `events_assign_film` trigger resolves
known source/booking identities on insert, including raw SQL imports and the admin
API. Existing dated import scripts require no changes. Conflicting identities
raise an error rather than silently associating the wrong film. Non-film events
and unknown provider IDs are left unlinked. Register each newly reviewed film and
its source keys before importing its screenings; never guess identity from titles.

The 2026-12-30 backfill creates six films and links 198 screenings. Five historical
screenings with a film page redirecting to 404 are excluded. Other film-tagged
items (including festivals, quizzes and single independent cinema events) are
not automatically treated as one of these films.

Reader-facing film titles were reviewed in a separate ChatGPT conversation:
https://chatgpt.com/c/6b351d69-8454-83eb-ad11-8e0cf6846545

See `artifacts/film-link-verification-2026-12-30.json` for source/booking checks,
redirect destinations, schedule API checks and limitations. A verified film page
is not a guarantee of checkout availability: five earlier sessions today were
absent from the current API schedule; two upcoming links lead to film pages only.

Database integration check (all temporary inserts are rolled back):
`FILMS_DB_TEST=1 node --test tests/film-import.integration.test.mjs`.
