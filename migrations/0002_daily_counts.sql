-- One row per daily function: how many answers came in and how many missed.
-- no: the daily number (day 1 is DAILY_START in problems/index.js). No user data.
CREATE TABLE daily_counts (
  no INTEGER PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  misses INTEGER NOT NULL DEFAULT 0
);
