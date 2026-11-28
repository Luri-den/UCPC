-- schema.sql - the survey inbox's database (Cloudflare D1). Run it once, in the D1 console or with:
--   npx wrangler d1 execute survey-inbox --remote --file=schema.sql
-- Safe to run again: nothing is replaced if it already exists. One database serves every county.

-- Surveys from invited volunteers and stories from the public, waiting for review
CREATE TABLE IF NOT EXISTS submissions (
  id          TEXT PRIMARY KEY,               -- made by the phone, so a survey sent twice is only kept once
  area        TEXT NOT NULL,                  -- county code (the Cemetery ID Letters, e.g. FC)
  channel     TEXT NOT NULL,                  -- 'member' (invited surveyor) or 'public' (story or correction)
  invite_code TEXT,                           -- which invite sent it (surveyors only)
  submitter   TEXT,
  kind        TEXT,                           -- 'survey', 'cemetery', 'marker', 'story' ...
  target_type TEXT,
  target_id   TEXT,
  data        TEXT,                           -- the answers, as JSON
  created     TEXT,                           -- when it was made on the phone
  received    TEXT NOT NULL,                  -- when the inbox got it
  status      TEXT NOT NULL DEFAULT 'new'     -- new, approved, rejected, held
);
CREATE INDEX IF NOT EXISTS submissions_area_status ON submissions (area, status, received);
CREATE INDEX IF NOT EXISTS submissions_invite ON submissions (area, invite_code);

-- Photos and recordings sent with a submission (removed once approved or rejected, if the lead chooses)
CREATE TABLE IF NOT EXISTS media (
  id            TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL,
  idx           INTEGER NOT NULL,
  mime          TEXT NOT NULL,
  data          TEXT NOT NULL                 -- base64
);
CREATE INDEX IF NOT EXISTS media_submission ON media (submission_id);

-- Surveyor invites (the code in each volunteer's invite link)
CREATE TABLE IF NOT EXISTS invites (
  area    TEXT NOT NULL,
  code    TEXT NOT NULL,
  name    TEXT,
  created TEXT,
  revoked INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (area, code)
);

-- Leads added by a manager in the editor. Only a fingerprint (hash) of each key is kept, never the key itself.
CREATE TABLE IF NOT EXISTS leads (
  id       TEXT PRIMARY KEY,
  area     TEXT NOT NULL,
  name     TEXT,
  key_hash TEXT NOT NULL,
  created  TEXT,
  revoked  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS leads_lookup ON leads (area, key_hash);
