# Event data preferences

- Populate only one of `organization` or `organizer` for an event, never both. If `organization` is populated, leave `organizer` null; if `organizer` is populated, leave `organization` null. Do not invent a value when neither is known.
- For events by «Прямая речь», use `organization: "Прямая речь"` and leave `organizer` null. A speaker may be named in the title or description without filling `organizer`.
- For a confirmed free event, create an `event_prices` record with `amount: 0`. If the price is unknown, do not create an `event_prices` record; never use zero to represent an unknown price.
