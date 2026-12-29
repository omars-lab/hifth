-- The two tables every signed-in Hifth site starts with. Each site has its own database, so
-- these rows are never shared: someone on one site is unknown to the next.
--
--   people      who may come in. Found by the email the sign-in proved. Someone not here, or
--               whose status is not 'active', gets nothing, whatever the sign-in says.
--   change_log  one line per change: who, what, to which record, when. Written in the same
--               step as the change (lib/door.mjs), and never edited or removed by the site.
--               It holds codes only, never a name, an email or someone's words: a person may
--               ask to be forgotten, and their name can then be wiped from people while the
--               log still says that one and the same person did these things.

CREATE TABLE people (
  id          TEXT PRIMARY KEY,
  email       TEXT UNIQUE,
  name        TEXT,
  role        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'paused', 'ended', 'left')),
  created_at  INTEGER NOT NULL,
  -- Someone who can still sign in has a name and an email; only someone gone can be wiped.
  CHECK (status IN ('ended', 'left') OR (email IS NOT NULL AND name IS NOT NULL))
);

CREATE TABLE change_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  at         INTEGER NOT NULL,
  person_id  TEXT NOT NULL REFERENCES people(id),
  action     TEXT NOT NULL,
  about      TEXT NOT NULL,
  detail     TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX change_log_by_record ON change_log(about, id);

CREATE TRIGGER change_log_is_never_edited BEFORE UPDATE ON change_log
BEGIN SELECT RAISE(ABORT, 'the change log is never edited'); END;
CREATE TRIGGER change_log_is_never_removed BEFORE DELETE ON change_log
BEGIN SELECT RAISE(ABORT, 'the change log is never removed'); END;
