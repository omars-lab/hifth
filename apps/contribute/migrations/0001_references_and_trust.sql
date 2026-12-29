-- contribute.hifth.app's own tables, after the base's people and change_log
-- (packages/site-kit/migrations). The rules behind them: docs/design/contributor-trust.md.

-- What the site keeps about a contributor beyond the base's row. "stated" is what they say of
-- themselves; "confirmed" is what an admin found out from the source, and how.
CREATE TABLE contributors (
  person_id    TEXT PRIMARY KEY REFERENCES people(id),
  subject      TEXT NOT NULL,
  standing     TEXT NOT NULL DEFAULT 'new' CHECK (standing IN ('new', 'trusted')),
  invited_by   TEXT NOT NULL REFERENCES people(id),
  trusted_by   TEXT REFERENCES people(id),
  stated       TEXT,
  confirmed    TEXT,
  link         TEXT,
  show_name    INTEGER NOT NULL DEFAULT 0,
  agreed_at    INTEGER,
  vouching_paused INTEGER NOT NULL DEFAULT 0,
  -- The second yes never comes from the one who let them in.
  CHECK (trusted_by IS NULL OR trusted_by <> invited_by)
);

-- A vouch opens an application. An admin decides, with a reason either way.
CREATE TABLE applications (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  opened_at   INTEGER NOT NULL,
  decided_at  INTEGER,
  decided_by  TEXT REFERENCES people(id),
  answer      TEXT CHECK (answer IN ('yes', 'no')),
  reason      TEXT,
  person_id   TEXT REFERENCES people(id)
);
CREATE TABLE vouches (
  application_id TEXT NOT NULL REFERENCES applications(id),
  by_id       TEXT NOT NULL REFERENCES people(id),
  basis       TEXT NOT NULL CHECK (basis IN ('taught-them', 'worked-with-them', 'know-their-work')),
  says        TEXT NOT NULL,
  at          INTEGER NOT NULL,
  PRIMARY KEY (application_id, by_id)
);
-- A tie someone declared: same teacher, institute, employer, family, or a dispute.
CREATE TABLE ties (
  a_id        TEXT NOT NULL REFERENCES people(id),
  b_id        TEXT NOT NULL REFERENCES people(id),
  at          INTEGER NOT NULL,
  PRIMARY KEY (a_id, b_id),
  CHECK (a_id <> b_id)
);

-- Works and references are kept as the records the app's build reads (packages/core
-- references.ts), and checked by the same rules. The columns beside them are what is searched.
CREATE TABLE works (
  id          TEXT PRIMARY KEY,
  record      TEXT NOT NULL,
  added_by    TEXT NOT NULL REFERENCES people(id),
  at          INTEGER NOT NULL
);
CREATE TABLE verse_references (
  id          TEXT PRIMARY KEY,
  giver_id    TEXT NOT NULL REFERENCES people(id),
  work_id     TEXT NOT NULL REFERENCES works(id),
  verse       TEXT NOT NULL,
  record      TEXT NOT NULL,
  how         TEXT NOT NULL CHECK (how IN ('opened-this-edition', 'saw-a-scan', 'from-another-work', 'told-by-someone', 'a-tool-suggested-it')),
  via         TEXT NOT NULL,
  given_at    INTEGER NOT NULL,
  state       TEXT NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'returned', 'checked', 'rechecking', 'withdrawn'))
);
CREATE INDEX references_by_state ON verse_references(state, given_at);
CREATE INDEX references_by_giver ON verse_references(giver_id, given_at);
CREATE TABLE checks (
  id           TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL REFERENCES verse_references(id),
  by_id        TEXT NOT NULL REFERENCES people(id),
  saw          TEXT NOT NULL,
  seen         TEXT NOT NULL,
  verdict      TEXT NOT NULL CHECK (verdict IN ('confirmed', 'disputed')),
  reason       TEXT,
  none_fits    INTEGER NOT NULL DEFAULT 0,
  -- An error that would send a reader to the wrong place; only these count towards a review.
  serious      INTEGER NOT NULL DEFAULT 0,
  at           INTEGER NOT NULL
);
CREATE INDEX checks_by_reference ON checks(reference_id, at);

CREATE TABLE reports (
  id           TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL REFERENCES verse_references(id),
  by_id        TEXT NOT NULL REFERENCES people(id),
  reason       TEXT NOT NULL,
  -- Did they open the pages themselves, were they told, or do they see a pattern?
  basis        TEXT NOT NULL CHECK (basis IN ('opened-the-pages', 'was-told', 'sees-a-pattern')),
  invention    INTEGER NOT NULL DEFAULT 0,
  found        TEXT CHECK (found IN ('right', 'wrong')),
  at           INTEGER NOT NULL
);

-- A look at a person. It opens by itself when enough arrives, and people decide what follows.
CREATE TABLE reviews (
  id          TEXT PRIMARY KEY,
  person_id   TEXT NOT NULL REFERENCES people(id),
  because     TEXT NOT NULL,
  opened_at   INTEGER NOT NULL,
  held_at     INTEGER,
  held_because TEXT,
  answer      TEXT,
  answered_at INTEGER,
  closed_at   INTEGER,
  outcome     TEXT CHECK (outcome IN ('cleared', 'ended'))
);
CREATE UNIQUE INDEX one_open_review_each ON reviews(person_id) WHERE closed_at IS NULL;
CREATE TABLE yeses_to_end (
  review_id   TEXT NOT NULL REFERENCES reviews(id),
  by_id       TEXT NOT NULL REFERENCES people(id),
  reason      TEXT NOT NULL,
  at          INTEGER NOT NULL,
  PRIMARY KEY (review_id, by_id)
);
