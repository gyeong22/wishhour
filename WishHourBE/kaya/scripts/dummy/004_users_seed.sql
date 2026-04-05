

BEGIN;

-- users dummy seed (fresh copy)
-- If a previous run failed in the same SQL session, run ROLLBACK first.
--
-- Plain password for all seeded users:
-- - Password123
--
-- Fixed BCrypt hash for Password123:
-- - $2a$10$4O5UlH.u4gSeylVGrR64sOHph4IqWpwX3jzfmmi6UDmRDDzgNlHoS
--
-- User groups:
-- - admin:   1
-- - heavy:   200
-- - middle:  1300
-- - general: 8500
--
-- Total inserted on empty DB:
-- - 10001 users

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'users'
    ) THEN
        RAISE EXCEPTION 'users table not found. Start the application once so Hibernate can create business tables first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.sequences
        WHERE sequence_schema = current_schema()
          AND sequence_name = 'basic_id_sequence'
    ) THEN
        RAISE EXCEPTION 'basic_id_sequence not found. Verify Hibernate sequence creation first.';
    END IF;
END $$;

WITH admin_seed AS (
    SELECT
        0 AS sort_group,
        1 AS seq,
        'admin.seed@wishhour.example'::VARCHAR(255) AS email,
        'admin'::VARCHAR(10) AS nickname,
        'ADMIN'::VARCHAR(20) AS role,
        TRUE AS allow_anonymous_wish,
        TIMESTAMPTZ '2024-01-01 09:00:00+09' AS created_at,
        TIMESTAMPTZ '2024-01-02 09:00:00+09' AS updated_at
),
heavy_users AS (
    SELECT
        1 AS sort_group,
        gs AS seq,
        ('heavy' || lpad(gs::TEXT, 4, '0') || '@wishhour.example')::VARCHAR(255) AS email,
        ('h' || lpad(gs::TEXT, 6, '0'))::VARCHAR(10) AS nickname,
        'USER'::VARCHAR(20) AS role,
        (gs % 10) < 9 AS allow_anonymous_wish,
        TIMESTAMPTZ '2025-10-01 09:00:00+09'
            - (((gs * 3) % 120) * interval '1 day')
            - ((gs % 24) * interval '1 hour') AS created_at,
        TIMESTAMPTZ '2025-10-01 09:00:00+09'
            - (((gs * 3) % 120) * interval '1 day')
            - ((gs % 24) * interval '1 hour')
            + (((gs * 5) % 48) * interval '1 hour') AS updated_at
    FROM generate_series(1, 200) AS gs
),
middle_users AS (
    SELECT
        2 AS sort_group,
        gs AS seq,
        ('middle' || lpad(gs::TEXT, 4, '0') || '@wishhour.example')::VARCHAR(255) AS email,
        ('m' || lpad(gs::TEXT, 6, '0'))::VARCHAR(10) AS nickname,
        'USER'::VARCHAR(20) AS role,
        (gs % 10) < 8 AS allow_anonymous_wish,
        TIMESTAMPTZ '2025-05-01 09:00:00+09'
            - (((gs * 5) % 240) * interval '1 day')
            - ((gs % 24) * interval '1 hour') AS created_at,
        TIMESTAMPTZ '2025-05-01 09:00:00+09'
            - (((gs * 5) % 240) * interval '1 day')
            - ((gs % 24) * interval '1 hour')
            + (((gs * 7) % 72) * interval '1 hour') AS updated_at
    FROM generate_series(1, 1300) AS gs
),
general_users AS (
    SELECT
        3 AS sort_group,
        gs AS seq,
        ('user' || lpad(gs::TEXT, 6, '0') || '@wishhour.example')::VARCHAR(255) AS email,
        ('u' || lpad(gs::TEXT, 6, '0'))::VARCHAR(10) AS nickname,
        'USER'::VARCHAR(20) AS role,
        (gs % 10) < 7 AS allow_anonymous_wish,
        TIMESTAMPTZ '2024-01-01 09:00:00+09'
            + (((gs * 11) % 720) * interval '1 day')
            + (((gs * 97) % 86400) * interval '1 second') AS created_at,
        TIMESTAMPTZ '2024-01-01 09:00:00+09'
            + (((gs * 11) % 720) * interval '1 day')
            + (((gs * 97) % 86400) * interval '1 second')
            + (((gs * 3) % 36) * interval '1 hour') AS updated_at
    FROM generate_series(1, 8500) AS gs
),
seed_rows AS (
    SELECT * FROM admin_seed
    UNION ALL
    SELECT * FROM heavy_users
    UNION ALL
    SELECT * FROM middle_users
    UNION ALL
    SELECT * FROM general_users
),
missing_rows AS (
    SELECT
        s.sort_group,
        s.seq,
        s.email,
        '$2a$10$4O5UlH.u4gSeylVGrR64sOHph4IqWpwX3jzfmmi6UDmRDDzgNlHoS'::VARCHAR(255) AS password,
        s.nickname,
        s.role,
        s.allow_anonymous_wish,
        s.created_at,
        s.updated_at
    FROM seed_rows s
    WHERE NOT EXISTS (
        SELECT 1
        FROM users u
        WHERE u.email = s.email
    )
)
INSERT INTO users (
    id,
    email,
    password,
    nickname,
    role,
    allow_anonymous_wish,
    created_at,
    updated_at
)
SELECT
    nextval('basic_id_sequence'),
    email,
    password,
    nickname,
    role,
    allow_anonymous_wish,
    created_at,
    updated_at
FROM missing_rows
ORDER BY sort_group, seq;

COMMIT;
