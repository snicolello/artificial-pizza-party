-- Local preview. A retry returns the original check. One posted line per visit + request.
CREATE TABLE bar_checks (
  seq INTEGER PRIMARY KEY,
  visit_id TEXT NOT NULL REFERENCES visits(visit_id),
  request_id TEXT NOT NULL,
  drink TEXT NOT NULL,
  cents INTEGER NOT NULL CHECK(cents > 0),
  total INTEGER NOT NULL,
  round_no INTEGER NOT NULL,
  UNIQUE(visit_id, request_id)
);
CREATE TRIGGER post_drink AFTER INSERT ON bar_checks BEGIN
  UPDATE visits SET perk_count=perk_count+1, perk_total=perk_total+NEW.cents
    WHERE visit_id=NEW.visit_id;
END;
