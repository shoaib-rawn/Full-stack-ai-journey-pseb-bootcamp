CREATE TABLE IF NOT EXISTS neatnotes_drafts (
  owner_id text NOT NULL,
  id uuid NOT NULL,
  name text NOT NULL,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, id)
);
CREATE INDEX IF NOT EXISTS neatnotes_drafts_history ON neatnotes_drafts (owner_id, updated_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS neatnotes_downloads (
  owner_id text NOT NULL,
  id uuid NOT NULL,
  name text NOT NULL,
  bytes integer NOT NULL CHECK (bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, id)
);
CREATE INDEX IF NOT EXISTS neatnotes_downloads_history ON neatnotes_downloads (owner_id, created_at DESC, id DESC);
ALTER TABLE neatnotes_downloads ADD COLUMN IF NOT EXISTS file_key text;
ALTER TABLE neatnotes_downloads ADD COLUMN IF NOT EXISTS download_name text;

CREATE TABLE IF NOT EXISTS neatnotes_ai_budget (
  period date PRIMARY KEY,
  requests integer NOT NULL CHECK (requests > 0)
);
