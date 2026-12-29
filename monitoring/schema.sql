CREATE TABLE IF NOT EXISTS counts (
  phase TEXT NOT NULL CHECK(phase IN ('create','join','reconnect')),
  slot INTEGER NOT NULL,
  bucket INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (phase, slot)
);
