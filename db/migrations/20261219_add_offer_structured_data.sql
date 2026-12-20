-- Keep unknown ticket availability and sale dates null.
ALTER TABLE event_prices
  ADD COLUMN IF NOT EXISTS valid_from timestamptz,
  ADD COLUMN IF NOT EXISTS availability text
    CHECK (availability IN ('InStock', 'SoldOut', 'PreOrder'));
