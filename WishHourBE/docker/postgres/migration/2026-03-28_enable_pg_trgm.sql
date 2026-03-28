-- PostgreSQL trigram extension enable script
-- Purpose: enable similarity(), % operator, and trigram-based indexing

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Optional: verify installation
-- SELECT extname FROM pg_extension WHERE extname = 'pg_trgm';

-- Optional: create trigram index for faster target name search
-- CREATE INDEX IF NOT EXISTS idx_target_name_trgm
-- ON target
-- USING gin (name gin_trgm_ops);
