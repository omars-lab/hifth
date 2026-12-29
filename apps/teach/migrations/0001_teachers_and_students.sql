-- teach.hifth.app (docs/design/sharing-between-readers.md). A student chooses a teacher and what
-- that teacher sees; nothing here is filled in by anyone but the person it belongs to.
CREATE TABLE teachers (
  person_id    TEXT PRIMARY KEY REFERENCES people(id),
  stated       TEXT NOT NULL,              -- what they teach and where, in their own words
  code         TEXT UNIQUE,                -- what a student types; none until approved
  approved_by  TEXT REFERENCES people(id),
  approved_at  INTEGER,
  CHECK ((code IS NULL) = (approved_at IS NULL))
);

-- One student with one teacher. The student asks, the teacher accepts, either ends it.
CREATE TABLE joins (
  id           TEXT PRIMARY KEY,
  student_id   TEXT NOT NULL REFERENCES people(id),
  teacher_id   TEXT NOT NULL REFERENCES teachers(person_id),
  asked_at     INTEGER NOT NULL,
  accepted_at  INTEGER,
  ended_at     INTEGER,
  CHECK (student_id <> teacher_id)
);
CREATE UNIQUE INDEX one_open_join ON joins(student_id, teacher_id) WHERE ended_at IS NULL;

-- The copy the student last sent. A new one replaces it; ending the join removes it. It says
-- what and where, never when the student read (owner, 2026-11-12).
CREATE TABLE shared (
  join_id   TEXT PRIMARY KEY REFERENCES joins(id),
  copy      TEXT NOT NULL,
  sent_at   INTEGER NOT NULL
);

-- One question and one answer about one verse. Not a chat.
CREATE TABLE questions (
  id           TEXT PRIMARY KEY,
  join_id      TEXT NOT NULL REFERENCES joins(id),
  verse        TEXT NOT NULL,
  word         INTEGER,
  asks         TEXT NOT NULL,
  asked_at     INTEGER NOT NULL,
  answer       TEXT,
  answered_at  INTEGER,
  seen_at      INTEGER
);

-- Either side blocks the other. The student may not ask to join again, nor the teacher answer.
CREATE TABLE blocks (
  by_id   TEXT NOT NULL REFERENCES people(id),
  who_id  TEXT NOT NULL REFERENCES people(id),
  at      INTEGER NOT NULL,
  PRIMARY KEY (by_id, who_id)
);

-- "This is not right", from either side, for an admin. It keeps the words complained of, since
-- ending the join removes them everywhere else.
CREATE TABLE reports (
  id         TEXT PRIMARY KEY,
  by_id      TEXT NOT NULL REFERENCES people(id),
  about_id   TEXT NOT NULL REFERENCES people(id),
  reason     TEXT NOT NULL,
  words      TEXT,
  at         INTEGER NOT NULL,
  closed_at  INTEGER
);
