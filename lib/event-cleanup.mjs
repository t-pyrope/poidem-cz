// Event timestamps contain local wall-clock time, not UTC instants.
// Retain the last fourteen calendar days, including long-running events.
export const deletePastEventsSql = `
  DELETE FROM events
  WHERE COALESCE(end_date, date) <
    ((CURRENT_TIMESTAMP AT TIME ZONE 'Europe/Prague')::date - 14)
`;
