-- Private local preview. No visit identity, public API or export relationship.
CREATE TABLE facilities_benches (
  ticket TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  body TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX facilities_expiry ON facilities_benches(expires);
