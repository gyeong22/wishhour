ROLLBACK;

BEGIN;

-- wish dummy seed
-- If a previous run failed in the same SQL session, run ROLLBACK first.
--
-- This script seeds:
-- - TARGET wishes: 85000
-- - USER wishes:   15000
-- - total seeded wishes: 100000
--
-- Distribution notes:
-- - country_id is fixed to 410 (대한민국) to match the current service behavior
-- - TARGET wishes are skewed toward a small hot set of targets
-- - USER wishes use only currently usable share_link rows:
--   is_active = true, created_at <= CURRENT_TIMESTAMP, expire_at > CURRENT_TIMESTAMP
-- - USER wishes always keep recipient_user_id / share_link_id / event_id aligned
-- - USER wishes never assign writer_user_id = recipient_user_id
-- - rows are rerunnable by deterministic content markers such as 기록번호 T000001 / U000001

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
          AND table_name = 'target'
    ) THEN
        RAISE EXCEPTION 'target table not found. Apply target seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'share_link'
    ) THEN
        RAISE EXCEPTION 'share_link table not found. Apply share_link seed first.';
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
          AND table_name = 'country'
    ) THEN
        RAISE EXCEPTION 'country table not found. Apply country seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'wish'
    ) THEN
        CREATE TABLE wish (
            country_id BIGINT NULL,
            created_at TIMESTAMPTZ NOT NULL,
            event_id BIGINT NOT NULL,
            recipient_target_id BIGINT NULL,
            recipient_user_id BIGINT NULL,
            share_link_id BIGINT NULL,
            updated_at TIMESTAMPTZ NULL,
            wish_id BIGINT NOT NULL,
            writer_user_id BIGINT NULL,
            content TEXT NOT NULL,
            nickname VARCHAR(255) NULL,
            recipient_type VARCHAR(255) NOT NULL,
            status VARCHAR(255) NOT NULL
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
        FROM country
        WHERE country_id = 410
    ) THEN
        RAISE EXCEPTION 'country_id 410 (대한민국) not found. Apply country seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM event
    ) THEN
        RAISE EXCEPTION 'event rows not found. Seed at least one event before running wish seed.';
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
        FROM target
    ) THEN
        RAISE EXCEPTION 'target rows not found. Apply target seed first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM share_link
        WHERE is_active = TRUE
          AND created_at <= CURRENT_TIMESTAMP
          AND expire_at > CURRENT_TIMESTAMP
    ) THEN
        RAISE EXCEPTION 'usable active share_link rows not found for the current DB time.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'wish'::regclass
          AND conname = 'wish_pkey'
    ) THEN
        ALTER TABLE wish
            ADD CONSTRAINT wish_pkey PRIMARY KEY (wish_id);
    END IF;
END $$;

WITH seed_parts AS (
    SELECT
        ARRAY['푸른','달빛','은하','따뜻한','반짝','노을','초록','고요한','맑은','하늘','별빛','새벽']::TEXT[] AS nick_lefts,
        ARRAY['별','숲','고래','바람','달','하늘','파도','나무','구름','노래','여울','조각']::TEXT[] AS nick_rights
),
preferred_event AS (
    SELECT
        e.event_id,
        e.name,
        e.start_at,
        e.ends_at
    FROM event e
    ORDER BY
        CASE
            WHEN e.start_at <= CURRENT_TIMESTAMP AND e.ends_at >= CURRENT_TIMESTAMP THEN 0
            WHEN e.start_at <= CURRENT_TIMESTAMP THEN 1
            ELSE 2
        END,
        e.event_id
    LIMIT 1
),
event_context AS (
    SELECT
        pe.event_id,
        pe.name,
        pe.start_at,
        pe.ends_at,
        LEAST(pe.ends_at, CURRENT_TIMESTAMP) AS effective_end_at,
        CASE
            WHEN pe.start_at <= LEAST(pe.ends_at, CURRENT_TIMESTAMP) - interval '1 day'
                THEN pe.start_at
            ELSE LEAST(pe.ends_at, CURRENT_TIMESTAMP) - interval '1 day'
        END AS effective_start_at,
        GREATEST(
            1::BIGINT,
            EXTRACT(
                EPOCH FROM (
                    LEAST(pe.ends_at, CURRENT_TIMESTAMP)
                    - CASE
                        WHEN pe.start_at <= LEAST(pe.ends_at, CURRENT_TIMESTAMP) - interval '1 day'
                            THEN pe.start_at
                        ELSE LEAST(pe.ends_at, CURRENT_TIMESTAMP) - interval '1 day'
                    END
                )
            )::BIGINT
        ) AS window_seconds
    FROM preferred_event pe
),
dummy_users AS (
    SELECT
        u.id AS user_id,
        u.allow_anonymous_wish,
        ROW_NUMBER() OVER (
            ORDER BY
                CASE
                    WHEN u.email LIKE 'heavy%@wishhour.example' THEN 1
                    WHEN u.email LIKE 'middle%@wishhour.example' THEN 2
                    WHEN u.email LIKE 'user%@wishhour.example' THEN 3
                    ELSE 9
                END,
                u.id
        ) AS user_rank
    FROM users u
    WHERE u.email LIKE '%@wishhour.example'
      AND u.email <> 'admin.seed@wishhour.example'
),
writer_stats AS (
    SELECT
        COUNT(*) AS total_users,
        LEAST(COUNT(*), 200) AS hot_user_count,
        LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 200), 0), 800) AS warm_user_count,
        GREATEST(
            COUNT(*)
            - LEAST(COUNT(*), 200)
            - LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 200), 0), 800),
            0
        ) AS cold_user_count
    FROM dummy_users
),
ranked_targets AS (
    SELECT
        t.target_id,
        t.category_id,
        t.name,
        ROW_NUMBER() OVER (ORDER BY t.target_id) AS target_rank
    FROM target t
),
target_stats AS (
    SELECT
        COUNT(*) AS total_targets,
        LEAST(COUNT(*), 50) AS hot_target_count,
        LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 50), 0), 450) AS warm_target_count,
        GREATEST(
            COUNT(*)
            - LEAST(COUNT(*), 50)
            - LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 50), 0), 450),
            0
        ) AS cold_target_count
    FROM ranked_targets
),
usable_share_links AS (
    SELECT
        sl.share_link_id,
        sl.user_id AS recipient_user_id,
        sl.event_id,
        sl.created_at AS share_link_created_at,
        sl.expire_at,
        ru.allow_anonymous_wish,
        ru.user_rank AS recipient_user_rank,
        ROW_NUMBER() OVER (ORDER BY sl.share_link_id) AS link_rank
    FROM share_link sl
    JOIN event_context ec
      ON ec.event_id = sl.event_id
    JOIN dummy_users ru
      ON ru.user_id = sl.user_id
    WHERE sl.is_active = TRUE
      AND sl.created_at <= CURRENT_TIMESTAMP
      AND sl.expire_at > CURRENT_TIMESTAMP
),
link_stats AS (
    SELECT
        COUNT(*) AS total_links,
        LEAST(COUNT(*), 80) AS hot_link_count,
        LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 80), 0), 320) AS warm_link_count,
        GREATEST(
            COUNT(*)
            - LEAST(COUNT(*), 80)
            - LEAST(GREATEST(COUNT(*) - LEAST(COUNT(*), 80), 0), 320),
            0
        ) AS cold_link_count
    FROM usable_share_links
),
target_numbers AS (
    SELECT gs AS seed_seq
    FROM generate_series(1, 85000) AS gs
),
target_base AS (
    SELECT
        1 AS sort_group,
        tn.seed_seq,
        ec.event_id,
        ec.effective_start_at,
        ec.effective_end_at,
        ec.window_seconds,
        CASE
            WHEN ts.hot_target_count > 0 AND ((tn.seed_seq * 19) % 100) < 40
                THEN ((tn.seed_seq * 29 + 7) % ts.hot_target_count) + 1
            WHEN ts.warm_target_count > 0 AND ((tn.seed_seq * 19) % 100) < 80
                THEN ts.hot_target_count + (((tn.seed_seq * 31 + 13) % ts.warm_target_count) + 1)
            WHEN ts.cold_target_count > 0
                THEN ts.hot_target_count + ts.warm_target_count + (((tn.seed_seq * 41 + 19) % ts.cold_target_count) + 1)
            ELSE ((tn.seed_seq * 29 + 7) % ts.total_targets) + 1
        END AS target_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((tn.seed_seq * 17) % 100) < 50
                THEN ((tn.seed_seq * 37 + 11) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((tn.seed_seq * 17) % 100) < 80
                THEN ws.hot_user_count + (((tn.seed_seq * 53 + 17) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((tn.seed_seq * 71 + 23) % ws.cold_user_count) + 1)
            ELSE ((tn.seed_seq * 37 + 11) % ws.total_users) + 1
        END AS primary_writer_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((tn.seed_seq * 23) % 100) < 45
                THEN ((tn.seed_seq * 43 + 5) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((tn.seed_seq * 23) % 100) < 80
                THEN ws.hot_user_count + (((tn.seed_seq * 59 + 29) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((tn.seed_seq * 73 + 31) % ws.cold_user_count) + 1)
            ELSE ((tn.seed_seq * 43 + 5) % ws.total_users) + 1
        END AS secondary_writer_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((tn.seed_seq * 29) % 100) < 40
                THEN ((tn.seed_seq * 47 + 3) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((tn.seed_seq * 29) % 100) < 80
                THEN ws.hot_user_count + (((tn.seed_seq * 61 + 37) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((tn.seed_seq * 79 + 41) % ws.cold_user_count) + 1)
            ELSE ((tn.seed_seq * 47 + 3) % ws.total_users) + 1
        END AS tertiary_writer_rank,
        CASE
            WHEN ((tn.seed_seq * 17) % 100) < 35 THEN TRUE
            ELSE FALSE
        END AS anonymous_flag,
        CASE
            WHEN ((tn.seed_seq * 13) % 1000) < 970 THEN 'ACTIVE'
            WHEN ((tn.seed_seq * 13) % 1000) < 988 THEN 'HIDDEN'
            WHEN ((tn.seed_seq * 13) % 1000) < 996 THEN 'REPORTED'
            ELSE 'DELETED'
        END AS status
    FROM target_numbers tn
    CROSS JOIN event_context ec
    CROSS JOIN target_stats ts
    CROSS JOIN writer_stats ws
),
target_joined AS (
    SELECT
        tb.sort_group,
        tb.seed_seq,
        tb.event_id,
        tb.effective_start_at,
        tb.effective_end_at,
        tb.window_seconds,
        tb.anonymous_flag,
        tb.status,
        rt.target_id,
        rt.target_rank,
        rt.name AS target_name,
        pwu.user_id AS primary_writer_user_id,
        swu.user_id AS secondary_writer_user_id,
        twu.user_id AS tertiary_writer_user_id
    FROM target_base tb
    JOIN ranked_targets rt
      ON rt.target_rank = tb.target_rank
    LEFT JOIN dummy_users pwu
      ON pwu.user_rank = tb.primary_writer_rank
    LEFT JOIN dummy_users swu
      ON swu.user_rank = tb.secondary_writer_rank
    LEFT JOIN dummy_users twu
      ON twu.user_rank = tb.tertiary_writer_rank
),
target_prepared AS (
    SELECT
        tj.sort_group,
        tj.seed_seq,
        COALESCE(tj.primary_writer_user_id, tj.secondary_writer_user_id, tj.tertiary_writer_user_id) AS writer_user_id_candidate,
        410::BIGINT AS country_id,
        CASE
            WHEN tj.anonymous_flag THEN NULL
            ELSE COALESCE(tj.primary_writer_user_id, tj.secondary_writer_user_id, tj.tertiary_writer_user_id)
        END AS writer_user_id,
        (
            sp.nick_lefts[((tj.seed_seq * 7) % cardinality(sp.nick_lefts)) + 1]
            || sp.nick_rights[((tj.seed_seq * 11) % cardinality(sp.nick_rights)) + 1]
            || LPAD((((tj.seed_seq * 13) % 90) + 10)::TEXT, 2, '0')
        )::VARCHAR(255) AS nickname,
        (
            CASE ((tj.seed_seq - 1) % 8)
                WHEN 0 THEN tj.target_name || ' 더 환해지길 바라요.'
                WHEN 1 THEN tj.target_name || ' 좋은 소식이 이어지면 좋겠어요.'
                WHEN 2 THEN tj.target_name || ' 오래도록 평안하길 바랍니다.'
                WHEN 3 THEN tj.target_name || ' 관련된 일이 차분히 잘 풀리면 좋겠어요.'
                WHEN 4 THEN tj.target_name || ' 앞으로도 많은 사랑을 받길 바라요.'
                WHEN 5 THEN tj.target_name || ' 곁에 웃음이 더 많아지면 좋겠어요.'
                WHEN 6 THEN tj.target_name || ' 위한 응원이 오늘도 닿았으면 좋겠어요.'
                ELSE tj.target_name || ' 생각하면 떠오르는 좋은 장면이 더 많아지길 바라요.'
            END
            || ' 기록번호 T' || LPAD(tj.seed_seq::TEXT, 6, '0')
        ) AS content,
        tj.status::VARCHAR(255) AS status,
        tj.target_id AS recipient_target_id,
        NULL::BIGINT AS recipient_user_id,
        'TARGET'::VARCHAR(255) AS recipient_type,
        NULL::BIGINT AS share_link_id,
        tj.event_id,
        (
            tj.effective_start_at
            + (((tj.seed_seq * 131 + tj.target_rank * 17) % tj.window_seconds) * interval '1 second')
        ) AS created_at,
        CASE
            WHEN tj.status = 'ACTIVE' THEN NULL
            ELSE LEAST(
                tj.effective_end_at,
                (
                    tj.effective_start_at
                    + (((tj.seed_seq * 131 + tj.target_rank * 17) % tj.window_seconds) * interval '1 second')
                    + ((((tj.seed_seq * 7) % 120) + 1) * interval '1 hour')
                )
            )
        END AS updated_at
    FROM target_joined tj
    CROSS JOIN seed_parts sp
),
user_numbers AS (
    SELECT gs AS seed_seq
    FROM generate_series(1, 15000) AS gs
),
user_base AS (
    SELECT
        2 AS sort_group,
        un.seed_seq,
        CASE
            WHEN ls.hot_link_count > 0 AND ((un.seed_seq * 23) % 100) < 40
                THEN ((un.seed_seq * 29 + 3) % ls.hot_link_count) + 1
            WHEN ls.warm_link_count > 0 AND ((un.seed_seq * 23) % 100) < 75
                THEN ls.hot_link_count + (((un.seed_seq * 31 + 5) % ls.warm_link_count) + 1)
            WHEN ls.cold_link_count > 0
                THEN ls.hot_link_count + ls.warm_link_count + (((un.seed_seq * 37 + 7) % ls.cold_link_count) + 1)
            ELSE ((un.seed_seq * 29 + 3) % ls.total_links) + 1
        END AS link_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((un.seed_seq * 17) % 100) < 50
                THEN ((un.seed_seq * 41 + 13) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((un.seed_seq * 17) % 100) < 80
                THEN ws.hot_user_count + (((un.seed_seq * 57 + 19) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((un.seed_seq * 73 + 29) % ws.cold_user_count) + 1)
            ELSE ((un.seed_seq * 41 + 13) % ws.total_users) + 1
        END AS primary_writer_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((un.seed_seq * 21) % 100) < 45
                THEN ((un.seed_seq * 47 + 11) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((un.seed_seq * 21) % 100) < 80
                THEN ws.hot_user_count + (((un.seed_seq * 61 + 17) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((un.seed_seq * 79 + 23) % ws.cold_user_count) + 1)
            ELSE ((un.seed_seq * 47 + 11) % ws.total_users) + 1
        END AS secondary_writer_rank,
        CASE
            WHEN ws.hot_user_count > 0 AND ((un.seed_seq * 27) % 100) < 40
                THEN ((un.seed_seq * 53 + 7) % ws.hot_user_count) + 1
            WHEN ws.warm_user_count > 0 AND ((un.seed_seq * 27) % 100) < 80
                THEN ws.hot_user_count + (((un.seed_seq * 67 + 31) % ws.warm_user_count) + 1)
            WHEN ws.cold_user_count > 0
                THEN ws.hot_user_count + ws.warm_user_count + (((un.seed_seq * 83 + 37) % ws.cold_user_count) + 1)
            ELSE ((un.seed_seq * 53 + 7) % ws.total_users) + 1
        END AS tertiary_writer_rank,
        CASE
            WHEN ((un.seed_seq * 19) % 100) < 25 THEN TRUE
            ELSE FALSE
        END AS wants_anonymous,
        CASE
            WHEN (((un.seed_seq + 85000) * 13) % 1000) < 970 THEN 'ACTIVE'
            WHEN (((un.seed_seq + 85000) * 13) % 1000) < 988 THEN 'HIDDEN'
            WHEN (((un.seed_seq + 85000) * 13) % 1000) < 996 THEN 'REPORTED'
            ELSE 'DELETED'
        END AS status
    FROM user_numbers un
    CROSS JOIN link_stats ls
    CROSS JOIN writer_stats ws
),
user_joined AS (
    SELECT
        ub.sort_group,
        ub.seed_seq,
        ub.wants_anonymous,
        ub.status,
        usl.share_link_id,
        usl.recipient_user_id,
        usl.event_id,
        usl.share_link_created_at,
        usl.expire_at,
        usl.allow_anonymous_wish,
        usl.recipient_user_rank,
        usl.link_rank,
        pwu.user_id AS primary_writer_user_id,
        swu.user_id AS secondary_writer_user_id,
        twu.user_id AS tertiary_writer_user_id,
        awu.user_id AS adjacent_writer_user_id
    FROM user_base ub
    JOIN usable_share_links usl
      ON usl.link_rank = ub.link_rank
    LEFT JOIN dummy_users pwu
      ON pwu.user_rank = ub.primary_writer_rank
    LEFT JOIN dummy_users swu
      ON swu.user_rank = ub.secondary_writer_rank
    LEFT JOIN dummy_users twu
      ON twu.user_rank = ub.tertiary_writer_rank
    LEFT JOIN writer_stats ws
      ON TRUE
    LEFT JOIN dummy_users awu
      ON awu.user_rank = CASE
          WHEN usl.recipient_user_rank < ws.total_users THEN usl.recipient_user_rank + 1
          ELSE 1
      END
),
user_prepared AS (
    SELECT
        uj.sort_group,
        uj.seed_seq,
        CASE
            WHEN uj.allow_anonymous_wish AND uj.wants_anonymous THEN NULL
            WHEN uj.primary_writer_user_id IS NOT NULL AND uj.primary_writer_user_id <> uj.recipient_user_id THEN uj.primary_writer_user_id
            WHEN uj.secondary_writer_user_id IS NOT NULL AND uj.secondary_writer_user_id <> uj.recipient_user_id THEN uj.secondary_writer_user_id
            WHEN uj.tertiary_writer_user_id IS NOT NULL AND uj.tertiary_writer_user_id <> uj.recipient_user_id THEN uj.tertiary_writer_user_id
            ELSE uj.adjacent_writer_user_id
        END AS writer_user_id,
        410::BIGINT AS country_id,
        (
            sp.nick_lefts[(((uj.seed_seq + 85000) * 7) % cardinality(sp.nick_lefts)) + 1]
            || sp.nick_rights[(((uj.seed_seq + 85000) * 11) % cardinality(sp.nick_rights)) + 1]
            || LPAD((((((uj.seed_seq + 85000) * 13) % 90) + 10))::TEXT, 2, '0')
        )::VARCHAR(255) AS nickname,
        (
            CASE ((uj.seed_seq - 1) % 8)
                WHEN 0 THEN '오늘 하루가 조금 덜 무겁고 더 따뜻했으면 좋겠어요.'
                WHEN 1 THEN '바라던 일이 천천히라도 잘 풀려가면 좋겠어요.'
                WHEN 2 THEN '마음속 소원이 조용히 이루어지길 바라요.'
                WHEN 3 THEN '지친 마음이 오늘 밤에는 조금 쉬어가면 좋겠어요.'
                WHEN 4 THEN '좋은 사람과 좋은 소식이 함께 찾아오면 좋겠어요.'
                WHEN 5 THEN '작은 웃음이 길게 남는 하루가 되면 좋겠어요.'
                WHEN 6 THEN '걱정하던 일이 예상보다 빨리 정리되면 좋겠어요.'
                ELSE '내일은 오늘보다 더 편안한 하루가 되길 바라요.'
            END
            || ' 기록번호 U' || LPAD(uj.seed_seq::TEXT, 6, '0')
        ) AS content,
        uj.status::VARCHAR(255) AS status,
        NULL::BIGINT AS recipient_target_id,
        uj.recipient_user_id,
        'USER'::VARCHAR(255) AS recipient_type,
        uj.share_link_id,
        uj.event_id,
        GREATEST(uj.share_link_created_at, ec.effective_start_at)
            + (
                (
                    (uj.seed_seq * 149 + uj.link_rank * 13)
                    % GREATEST(
                        1::BIGINT,
                        EXTRACT(
                            EPOCH FROM (
                                ec.effective_end_at - GREATEST(uj.share_link_created_at, ec.effective_start_at)
                            )
                        )::BIGINT
                    )
                ) * interval '1 second'
            ) AS created_at,
        CASE
            WHEN uj.status = 'ACTIVE' THEN NULL
            ELSE LEAST(
                ec.effective_end_at,
                (
                    GREATEST(uj.share_link_created_at, ec.effective_start_at)
                    + (
                        (
                            (uj.seed_seq * 149 + uj.link_rank * 13)
                            % GREATEST(
                                1::BIGINT,
                                EXTRACT(
                                    EPOCH FROM (
                                        ec.effective_end_at - GREATEST(uj.share_link_created_at, ec.effective_start_at)
                                    )
                                )::BIGINT
                            )
                        ) * interval '1 second'
                    )
                    + ((((uj.seed_seq * 5) % 96) + 1) * interval '1 hour')
                )
            )
        END AS updated_at
    FROM user_joined uj
    CROSS JOIN seed_parts sp
    CROSS JOIN event_context ec
),
seed_wishes AS (
    SELECT
        tp.sort_group,
        tp.seed_seq,
        tp.writer_user_id,
        tp.country_id,
        tp.nickname,
        tp.content,
        tp.status,
        tp.recipient_target_id,
        tp.recipient_user_id,
        tp.recipient_type,
        tp.share_link_id,
        tp.event_id,
        tp.created_at,
        tp.updated_at
    FROM target_prepared tp

    UNION ALL

    SELECT
        up.sort_group,
        up.seed_seq,
        up.writer_user_id,
        up.country_id,
        up.nickname,
        up.content,
        up.status,
        up.recipient_target_id,
        up.recipient_user_id,
        up.recipient_type,
        up.share_link_id,
        up.event_id,
        up.created_at,
        up.updated_at
    FROM user_prepared up
),
missing_wishes AS (
    SELECT
        sw.sort_group,
        sw.seed_seq,
        sw.writer_user_id,
        sw.country_id,
        sw.nickname,
        sw.content,
        sw.status,
        sw.recipient_target_id,
        sw.recipient_user_id,
        sw.recipient_type,
        sw.share_link_id,
        sw.event_id,
        sw.created_at,
        sw.updated_at
    FROM seed_wishes sw
    LEFT JOIN wish w
      ON w.content = sw.content
    WHERE w.wish_id IS NULL
)
INSERT INTO wish (
    wish_id,
    writer_user_id,
    country_id,
    nickname,
    content,
    status,
    recipient_target_id,
    recipient_user_id,
    recipient_type,
    share_link_id,
    event_id,
    created_at,
    updated_at
)
SELECT
    nextval('basic_id_sequence'),
    mw.writer_user_id,
    mw.country_id,
    mw.nickname,
    mw.content,
    mw.status,
    mw.recipient_target_id,
    mw.recipient_user_id,
    mw.recipient_type,
    mw.share_link_id,
    mw.event_id,
    mw.created_at,
    mw.updated_at
FROM missing_wishes mw
ORDER BY mw.sort_group, mw.seed_seq;

COMMIT;
