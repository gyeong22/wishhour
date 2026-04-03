ROLLBACK;

BEGIN;

-- share_link dummy seed
-- If a previous run failed in the same SQL session, run ROLLBACK first.
--
-- This script seeds:
-- - share_link: 3000 rows when at least 2 events exist
--   - event 1: 2200
--   - event 2: 800
--
-- Distribution notes:
-- - uses seeded dummy users only: heavy / middle / user emails
-- - excludes admin.seed@wishhour.example
-- - top-ranked users receive links for more than one event
-- - expire_at follows event.ends_at to stay consistent with service logic
-- - a minority of rows are marked inactive for realism
--
-- Required parent data:
-- - users table with dummy users
-- - event table with at least 1 row
-- - basic_id_sequence
--
-- Bootstrap:
-- - share_link table is created if missing

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'users'
    ) THEN
        RAISE EXCEPTION 'users table not found. Apply users seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'event'
    ) THEN
        RAISE EXCEPTION 'event table not found. Start the application once or apply event seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'share_link'
    ) THEN
        CREATE TABLE share_link (
            is_active BOOLEAN NOT NULL,
            created_at TIMESTAMPTZ NOT NULL,
            event_id BIGINT NOT NULL,
            expire_at TIMESTAMPTZ NOT NULL,
            share_link_id BIGINT NOT NULL,
            updated_at TIMESTAMPTZ NULL,
            user_id BIGINT NOT NULL,
            token VARCHAR(100) NOT NULL
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.sequences
        WHERE sequence_schema = current_schema()
          AND sequence_name = 'basic_id_sequence'
    ) THEN
        RAISE EXCEPTION 'basic_id_sequence not found. Verify Hibernate sequence creation first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM event
    ) THEN
        RAISE EXCEPTION 'event rows not found. Seed at least one event before running share_link seed.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM users
        WHERE email LIKE '%@wishhour.example'
          AND email <> 'admin.seed@wishhour.example'
    ) THEN
        RAISE EXCEPTION 'seeded dummy users not found. Apply users seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'share_link'::regclass
          AND conname = 'share_link_pkey'
    ) THEN
        ALTER TABLE share_link
            ADD CONSTRAINT share_link_pkey PRIMARY KEY (share_link_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'share_link'::regclass
          AND conname = 'uk_share_link_token'
    ) THEN
        ALTER TABLE share_link
            ADD CONSTRAINT uk_share_link_token UNIQUE (token);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'share_link'::regclass
          AND conname = 'uk_share_link_user_event'
    ) THEN
        ALTER TABLE share_link
            ADD CONSTRAINT uk_share_link_user_event UNIQUE (user_id, event_id);
    END IF;
END $$;

WITH event_slots AS (
    SELECT
        e.event_id,
        e.name,
        e.start_at,
        e.ends_at,
        GREATEST(1::BIGINT, EXTRACT(EPOCH FROM (e.ends_at - e.start_at))::BIGINT - 60) AS offset_window_seconds,
        ROW_NUMBER() OVER (ORDER BY e.event_id) AS event_seq
    FROM event e
),
event_summary AS (
    SELECT COUNT(*) AS event_count
    FROM event_slots
),
eligible_users AS (
    SELECT
        u.id AS user_id,
        u.email,
        u.nickname,
        CASE
            WHEN u.email LIKE 'heavy%@wishhour.example' THEN 1
            WHEN u.email LIKE 'middle%@wishhour.example' THEN 2
            WHEN u.email LIKE 'user%@wishhour.example' THEN 3
            ELSE 9
        END AS user_tier,
        ROW_NUMBER() OVER (
            ORDER BY
                CASE
                    WHEN u.email LIKE 'heavy%@wishhour.example' THEN 1
                    WHEN u.email LIKE 'middle%@wishhour.example' THEN 2
                    WHEN u.email LIKE 'user%@wishhour.example' THEN 3
                    ELSE 9
                END,
                u.id
        ) AS user_seq
    FROM users u
    WHERE u.email LIKE '%@wishhour.example'
      AND u.email <> 'admin.seed@wishhour.example'
),
planned_pairs AS (
    SELECT
        es.event_seq,
        es.event_id,
        es.start_at,
        es.ends_at,
        es.offset_window_seconds,
        eu.user_id,
        eu.user_tier,
        eu.user_seq
    FROM eligible_users eu
    JOIN event_slots es
      ON es.event_seq = 1
    CROSS JOIN event_summary evs
    WHERE eu.user_seq <= CASE
        WHEN evs.event_count >= 2 THEN 2200
        ELSE 3000
    END

    UNION ALL

    SELECT
        es.event_seq,
        es.event_id,
        es.start_at,
        es.ends_at,
        es.offset_window_seconds,
        eu.user_id,
        eu.user_tier,
        eu.user_seq
    FROM eligible_users eu
    JOIN event_slots es
      ON es.event_seq = 2
    WHERE eu.user_seq <= 800
),
prepared_links AS (
    SELECT
        pp.event_seq,
        pp.event_id,
        pp.user_id,
        pp.user_tier,
        pp.user_seq,
        LOWER('sl' || LPAD(pp.event_id::TEXT, 4, '0') || LPAD(pp.user_id::TEXT, 8, '0'))::VARCHAR(100) AS token,
        pp.ends_at AS expire_at,
        CASE
            WHEN pp.event_seq = 1 THEN (pp.user_seq % 7) <> 0
            ELSE (pp.user_seq % 13) <> 0
        END AS is_active,
        (
            pp.start_at
            + (((pp.user_seq * 977 + pp.event_id * 37) % pp.offset_window_seconds) * interval '1 second')
        ) AS created_at
    FROM planned_pairs pp
),
prepared_links_with_updated AS (
    SELECT
        pl.event_seq,
        pl.event_id,
        pl.user_id,
        pl.user_tier,
        pl.user_seq,
        pl.token,
        pl.expire_at,
        pl.is_active,
        pl.created_at,
        CASE
            WHEN pl.is_active THEN NULL
            ELSE LEAST(
                pl.expire_at,
                pl.created_at + (((pl.user_seq * 17 + pl.event_id * 11) % 168) * interval '1 hour')
            )
        END AS updated_at
    FROM prepared_links pl
),
missing_links AS (
    SELECT
        pl.event_seq,
        pl.event_id,
        pl.user_id,
        pl.user_tier,
        pl.user_seq,
        pl.token,
        pl.expire_at,
        pl.is_active,
        pl.created_at,
        pl.updated_at
    FROM prepared_links_with_updated pl
    LEFT JOIN share_link sl
      ON sl.user_id = pl.user_id
     AND sl.event_id = pl.event_id
    WHERE sl.share_link_id IS NULL
      AND NOT EXISTS (
          SELECT 1
          FROM share_link sl2
          WHERE sl2.token = pl.token
      )
)
INSERT INTO share_link (
    share_link_id,
    token,
    expire_at,
    is_active,
    user_id,
    event_id,
    created_at,
    updated_at
)
SELECT
    nextval('basic_id_sequence'),
    ml.token,
    ml.expire_at,
    ml.is_active,
    ml.user_id,
    ml.event_id,
    ml.created_at,
    ml.updated_at
FROM missing_links ml
ORDER BY ml.event_seq, ml.user_tier, ml.user_seq;

COMMIT;
