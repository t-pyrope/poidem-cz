# Films and screenings

`films` stores the shared title and optional description of a film. Each screening
remains an `events` row with its own city, local date/time, venue, language,
booking link, prices and existing detail-page URL. `events.film_id` is a nullable
foreign key; deleting a film unlinks screenings without deleting them.

Run `npm run db:migrate:films` before deploying the application. The migration is
transactional and repeatable. It does not create films or associate existing events
by title: matching titles alone are not sufficient evidence of identity.

After verifying sources and booking links under AGENTS.md, create a film using
editorially approved text and assign its ID to the verified screenings' `film_id`.
Import scripts may insert the relationship directly; the authenticated admin event
creation API also accepts an optional UUID `filmId`. The public submission form
is unchanged. There is no film-management UI in this change.

The feed groups filtered screenings by film ID, city and local calendar day before
applying the card limit. Every screening retains its own details and booking link,
including different languages and prices. Unlinked events retain ordinary cards.
This behavior applies to all feeds using EventsPage, including today and tomorrow.

Verification: `node --test tests/group-film-events.test.mjs`, `npx tsc --noEmit`
and ESLint on changed files.
