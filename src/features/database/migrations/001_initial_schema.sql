-- Calls table: Stores information about each call
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL CHECK(platform IN ('zoom', 'google-meet', 'teams', 'other')),
  status TEXT NOT NULL CHECK(status IN ('idle', 'active', 'recording', 'processing', 'complete')),
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  duration INTEGER,
  metadata TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Transcripts table: Stores full conversation transcripts
CREATE TABLE IF NOT EXISTS transcripts (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL UNIQUE,
  content TEXT,
  language TEXT DEFAULT 'en',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

-- Summaries table: Stores post-call analysis
CREATE TABLE IF NOT EXISTS summaries (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL UNIQUE,
  executive_summary TEXT,
  key_takeaways TEXT,
  action_items TEXT,
  next_steps TEXT,
  sales_stage TEXT,
  detected_objections TEXT,
  suggested_questions TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

-- Settings table: Stores user configuration
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  data_type TEXT DEFAULT 'string',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_calls_platform ON calls(platform);
CREATE INDEX IF NOT EXISTS idx_calls_status ON calls(status);
CREATE INDEX IF NOT EXISTS idx_calls_started_at ON calls(started_at);
CREATE INDEX IF NOT EXISTS idx_calls_created_at ON calls(created_at);
CREATE INDEX IF NOT EXISTS idx_transcripts_call_id ON transcripts(call_id);
CREATE INDEX IF NOT EXISTS idx_summaries_call_id ON summaries(call_id);
