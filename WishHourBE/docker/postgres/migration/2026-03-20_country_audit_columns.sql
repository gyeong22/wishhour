BEGIN;

ALTER TABLE country ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;
ALTER TABLE country ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

UPDATE country
SET created_at = COALESCE(created_at, NOW()),
    updated_at = COALESCE(updated_at, NOW())
WHERE created_at IS NULL OR updated_at IS NULL;

ALTER TABLE country ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE country ALTER COLUMN updated_at SET DEFAULT NOW();
ALTER TABLE country ALTER COLUMN created_at SET NOT NULL;

COMMIT;
