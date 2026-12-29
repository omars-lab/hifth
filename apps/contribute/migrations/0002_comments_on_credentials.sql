-- What a trusted contributor says about another's stated training: "I know this teacher", "this
-- date looks wrong". It informs an admin, who confirms with the source; it decides nothing.
CREATE TABLE comments (
  id          TEXT PRIMARY KEY,
  person_id   TEXT NOT NULL REFERENCES people(id),
  by_id       TEXT NOT NULL REFERENCES people(id),
  says        TEXT NOT NULL,
  at          INTEGER NOT NULL,
  CHECK (person_id <> by_id)
);
CREATE INDEX comments_by_person ON comments(person_id, at);
