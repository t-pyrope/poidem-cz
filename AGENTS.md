# Temporary scripts

- After verifying event sources and booking links, delete temporary downloaded HTML, text, and PDF copies. Do not commit raw downloaded pages; keep useful verification reports instead.

- If you create a script for a specific one-time task, delete it after it has completed its purpose and the result has been verified. Keep scripts only when they are needed for ongoing application operations, repeatable maintenance, migrations, or tests.

# Event data preferences

- If an event's exact address is unknown, set `address` to the event's city in Russian, for example `Прага`, `Брно`, `Братислава`, or `Варшава`. Never default to Prague for an event in another city.
- If an event's start time is unknown, use `00:00` for the time portion of `date`.
- Populate only one of `organization` or `organizer` for an event, never both. If `organization` is populated, leave `organizer` null; if `organizer` is populated, leave `organization` null. Do not invent a value when neither is known.
- For events by «Прямая речь», use `organization: "Прямая речь"` and leave `organizer` null. A speaker may be named in the title or description without filling `organizer`.
- For a confirmed free event, create an `event_prices` record with `amount: 0`. If the price is unknown, do not create an `event_prices` record; never use zero to represent an unknown price.
- Prefer detailed event descriptions: include as much useful information as the source provides. Use only facts supported by the source or explicitly supplied by the user; never invent details, make unsupported assumptions, repeat information unnecessarily, or add filler to increase length. If only one or two sentences are available, a short description is sufficient.

- Always check every event source and booking link before adding or updating an event. Follow redirects and verify that the destination is the intended event, not an error page. If login, anti-bot protection, or network errors prevent verification, report the link as unverified; never claim it works.

# Films and multiple screenings

- When the user supplies or asks to import multiple screenings of the same film, link all screenings to one shared `films` record through `events.film_id`. The feed must group them into one film card per city and calendar day, keeping the original compact card layout. Put the screening schedule and time selection on the event detail page, not inside feed cards.
- Keep each screening as a separate event with its own date/time, venue, language, prices and booking link. Different venues or screening languages do not require separate film records.
- Reuse an existing film and its verified `film_sources` mappings when available. For a new film, create the film record and register verified source keys before importing its screenings; otherwise assign `film_id` explicitly. Do not infer film identity from matching titles alone.
- After importing, verify that `film_id` is populated and that the actual page groups the screenings correctly; a successful import or schema migration alone is not sufficient.

# Event copy and editorial review

- Do not write reader-facing event copy yourself. Give the verified source facts and any existing texts to ChatGPT in a separate new chat/window, and ask it to write or edit the titles and descriptions before publishing them. This explicitly authorizes sending public event facts and event copy to ChatGPT for this editorial task; never send credentials, private database details, or personal user data.
- The reader is a person deciding whether to attend. Ask ChatGPT to prioritize what happens at the event, who it suits, the language, participation requirements, what the price includes, and how to join. Use natural, readable Russian, with useful detail supported by the sources and without filler or repeated metadata.
- Keep technical verification notes, HTTP statuses, redirects, database/import details, and research process out of event descriptions. Record those in the verification report. Include uncertainty in reader-facing copy only when it affects attendance, and phrase it simply and briefly.
- Check the returned copy against the source facts before saving it. ChatGPT must not invent facts or resolve conflicting times, prices, addresses, or languages by guessing. If ChatGPT is inaccessible, report the blocker instead of silently substituting your own copy.
