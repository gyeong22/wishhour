-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv
-- Source-of-truth for Docker first-time country schema bootstrap
BEGIN;

-- 1) Ensure base table and columns
CREATE TABLE IF NOT EXISTS country (
    country_id BIGINT PRIMARY KEY,
    country_name VARCHAR(100) NOT NULL,
    continent VARCHAR(50) NOT NULL,
    country_code VARCHAR(2) NOT NULL
);

-- 2) Migrate legacy columns if present
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'iso2')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'country_code') THEN
        ALTER TABLE country RENAME COLUMN iso2 TO country_code;
    END IF;
END $$;

ALTER TABLE country ADD COLUMN IF NOT EXISTS country_code VARCHAR(2);
ALTER TABLE country DROP COLUMN IF EXISTS iso2;
ALTER TABLE country DROP COLUMN IF EXISTS country_name_ko;

-- Normalize shape
ALTER TABLE country ALTER COLUMN country_name TYPE VARCHAR(100);
ALTER TABLE country ALTER COLUMN continent TYPE VARCHAR(50);
ALTER TABLE country ALTER COLUMN country_code TYPE VARCHAR(2);

UPDATE country
SET country_name = TRIM(country_name),
    continent = TRIM(continent),
    country_code = UPPER(TRIM(country_code));

COMMIT;

