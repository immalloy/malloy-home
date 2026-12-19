CREATE TABLE guestbook_entries_rebuild (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 1000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO guestbook_entries_rebuild (id, name, message, created_at)
SELECT id, name, message, created_at FROM guestbook_entries;

DROP TABLE guestbook_entries;
ALTER TABLE guestbook_entries_rebuild RENAME TO guestbook_entries;

CREATE INDEX IF NOT EXISTS guestbook_entries_created_at
  ON guestbook_entries (created_at DESC, id DESC);
