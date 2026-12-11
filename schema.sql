-- AVISION · Rev0 — D1 table for website chat leads
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT, company TEXT, phone TEXT, email TEXT, country TEXT,
  product TEXT, need TEXT, language TEXT, source TEXT, ip TEXT,
  status TEXT DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at);
