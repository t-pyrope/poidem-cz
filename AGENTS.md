# Event data preferences

- If an event's address is unknown, set `address` to `Прага`.
- If an event's start time is unknown, use `00:00` for the time portion of `date`.
- Populate only one of `organization` or `organizer` for an event, never both. If `organization` is populated, leave `organizer` null; if `organizer` is populated, leave `organization` null. Do not invent a value when neither is known.
- For events by «Прямая речь», use `organization: "Прямая речь"` and leave `organizer` null. A speaker may be named in the title or description without filling `organizer`.
- For a confirmed free event, create an `event_prices` record with `amount: 0`. If the price is unknown, do not create an `event_prices` record; never use zero to represent an unknown price.
- Prefer detailed event descriptions: include as much useful information as the source provides. Use only facts supported by the source or explicitly supplied by the user; never invent details, make unsupported assumptions, repeat information unnecessarily, or add filler to increase length. If only one or two sentences are available, a short description is sufficient.
