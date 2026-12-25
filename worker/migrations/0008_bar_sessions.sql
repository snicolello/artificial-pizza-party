-- SQLite cannot relax NOT NULL in place. Move every 0007 line, preserving
-- sequence, request keys and amounts, before installing the perk trigger.
CREATE TABLE bar_sessions (
  token_hash TEXT PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL
);
CREATE INDEX bar_expiry ON bar_sessions(expires_at);

CREATE TABLE next_checks (
  seq INTEGER PRIMARY KEY,
  visit_id TEXT REFERENCES visits(visit_id),
  session_id TEXT,
  request_id TEXT NOT NULL,
  drink TEXT NOT NULL,
  cents INTEGER NOT NULL CHECK(cents > 0),
  total INTEGER NOT NULL CHECK(typeof(total)='integer' AND total BETWEEN 1846636 AND 9007199254740991),
  round_no INTEGER NOT NULL CHECK(round_no BETWEEN 1 AND 9007199254740991),
  CHECK ((visit_id IS NULL) <> (session_id IS NULL)),
  UNIQUE(visit_id, request_id),
  UNIQUE(session_id, request_id)
);
INSERT INTO next_checks(seq,visit_id,request_id,drink,cents,total,round_no)
  SELECT seq,visit_id,request_id,drink,cents,total,round_no FROM bar_checks;
DROP TABLE bar_checks;
ALTER TABLE next_checks RENAME TO bar_checks;
CREATE INDEX bar_rounds ON bar_checks(session_id, seq);

CREATE TRIGGER post_drink AFTER INSERT ON bar_checks WHEN NEW.visit_id IS NOT NULL BEGIN
  UPDATE visits SET perk_count=perk_count+1, perk_total=perk_total+NEW.cents
    WHERE visit_id=NEW.visit_id;
END;
