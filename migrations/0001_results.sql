-- One row per GitHub user who signed in to share a result.
-- opener: 'hit' or 'miss' for the first answer to the hard opener, NULL before it.
-- height: how far up the ladder the user got, 0 to 7 (7 = the hardest problem cleared).
CREATE TABLE results (
  github_id INTEGER PRIMARY KEY,
  login TEXT NOT NULL,
  login_lc TEXT NOT NULL UNIQUE,
  avatar_url TEXT NOT NULL,
  opener TEXT CHECK (opener IN ('hit', 'miss')),
  height INTEGER NOT NULL DEFAULT 0 CHECK (height BETWEEN 0 AND 7),
  updated_at INTEGER NOT NULL
);
