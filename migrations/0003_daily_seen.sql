-- One row per counted daily answer, so a network adds at most one answer per day.
-- key: HMAC-SHA256 (keyed with SESSION_SECRET) of the day number and the client network
-- (the IPv4 address or the IPv6 /64). It is not reversible without the secret.
-- no: the daily number. The Worker deletes rows older than two days. No IP is stored.
CREATE TABLE daily_seen (
  key TEXT PRIMARY KEY,
  no INTEGER NOT NULL
);
CREATE INDEX daily_seen_no ON daily_seen (no);
