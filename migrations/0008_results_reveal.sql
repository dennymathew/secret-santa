-- When the admin revealed the results (Reveal results button). NULL = not revealed yet.
-- Until then GET /api/results returns every participant with an empty secretSanta.
ALTER TABLE game ADD COLUMN results_revealed_at TEXT;
