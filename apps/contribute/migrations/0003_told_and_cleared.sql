-- When the person a review is about was really told of it: the first time they saw it here, or an
-- admin's word that they told them, and how. Their time to answer counts from then.
ALTER TABLE reviews ADD COLUMN told_at INTEGER;
ALTER TABLE reviews ADD COLUMN told_how TEXT;

-- Clearing someone needs a reason, and two people after a claim of invention.
CREATE TABLE yeses_to_clear (
  review_id   TEXT NOT NULL REFERENCES reviews(id),
  by_id       TEXT NOT NULL REFERENCES people(id),
  reason      TEXT NOT NULL,
  at          INTEGER NOT NULL,
  PRIMARY KEY (review_id, by_id)
);
