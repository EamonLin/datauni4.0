CREATE TABLE IF NOT EXISTS default_order_sources (
  source_id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL UNIQUE,
  field_mapping TEXT NOT NULL,
  strip_quotes TEXT DEFAULT '{}',
  refund_quantity_condition TEXT DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_default_order_sources_created_at ON default_order_sources(created_at);
