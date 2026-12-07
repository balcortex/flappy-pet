-- Flappy Pet leaderboard schema
CREATE TABLE IF NOT EXISTS scores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  name_key   TEXT    NOT NULL UNIQUE,          -- lowercase, for case-insensitive matching
  score      INTEGER NOT NULL CHECK (score >= 0 AND score <= 1000000),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scores_rank ON scores (score DESC, updated_at ASC);