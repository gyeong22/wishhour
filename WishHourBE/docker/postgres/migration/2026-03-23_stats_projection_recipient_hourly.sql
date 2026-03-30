BEGIN;

ALTER TABLE IF EXISTS wish_stats_source
    ALTER COLUMN category_id DROP DEFAULT;

ALTER TABLE IF EXISTS wish_stats_source
    ALTER COLUMN category_id DROP NOT NULL;

UPDATE wish_stats_source
SET category_id = NULL
WHERE recipient_type = 'USER'
  AND category_id = 0;

ALTER TABLE IF EXISTS wish_stats_hourly
    ADD COLUMN IF NOT EXISTS recipient_type VARCHAR(20);

TRUNCATE TABLE wish_stats_hourly;

ALTER TABLE IF EXISTS wish_stats_hourly
    ALTER COLUMN recipient_type SET DEFAULT 'TARGET';

ALTER TABLE IF EXISTS wish_stats_hourly
    ALTER COLUMN recipient_type SET NOT NULL;

ALTER TABLE IF EXISTS wish_stats_hourly
    ALTER COLUMN created_at SET DEFAULT NOW();

ALTER TABLE IF EXISTS wish_stats_hourly
    ALTER COLUMN updated_at SET DEFAULT NOW();

DO $$
DECLARE
    existing_pk_name text;
BEGIN
    SELECT con.conname
    INTO existing_pk_name
    FROM pg_constraint con
    JOIN pg_class rel
      ON rel.oid = con.conrelid
    JOIN pg_namespace nsp
      ON nsp.oid = rel.relnamespace
    WHERE rel.relname = 'wish_stats_hourly'
      AND nsp.nspname = current_schema()
      AND con.contype = 'p'
    LIMIT 1;

    IF existing_pk_name IS NOT NULL THEN
        EXECUTE format(
            'ALTER TABLE wish_stats_hourly DROP CONSTRAINT %I',
            existing_pk_name
        );
    END IF;
END $$;

ALTER TABLE IF EXISTS wish_stats_hourly
    ADD CONSTRAINT pk_wish_stats_hourly
        PRIMARY KEY (event_id, recipient_type, bucket_hour, country_id, category_id);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_recipient_bucket
    ON wish_stats_hourly (event_id, recipient_type, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_recipient_country_bucket
    ON wish_stats_hourly (event_id, recipient_type, country_id, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_recipient_country_category_bucket
    ON wish_stats_hourly (event_id, recipient_type, country_id, category_id, bucket_hour);

INSERT INTO wish_stats_hourly (
    event_id,
    recipient_type,
    bucket_hour,
    country_id,
    category_id,
    wish_count,
    created_at,
    updated_at
)
SELECT event_id, recipient_type, bucket_hour, 0, 0, COUNT(*), NOW(), NOW()
FROM wish_stats_source
WHERE counted = TRUE
GROUP BY event_id, recipient_type, bucket_hour

UNION ALL

SELECT event_id, recipient_type, bucket_hour, country_id, 0, COUNT(*), NOW(), NOW()
FROM wish_stats_source
WHERE counted = TRUE
GROUP BY event_id, recipient_type, bucket_hour, country_id

UNION ALL

SELECT event_id, recipient_type, bucket_hour, country_id, category_id, COUNT(*), NOW(), NOW()
FROM wish_stats_source
WHERE counted = TRUE
  AND category_id IS NOT NULL
GROUP BY event_id, recipient_type, bucket_hour, country_id, category_id;

COMMIT;
