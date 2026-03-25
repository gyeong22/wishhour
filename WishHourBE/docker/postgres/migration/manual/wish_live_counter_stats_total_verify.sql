-- wish_live_counter / wish_stats_total 검증 SQL
-- 목적:
-- 1. wish_live_counter 가 wish_stats_source(counted=true) 기준 count 와 일치하는지 확인
-- 2. wish_stats_total 이 wish_stats_source(counted=true) 기준 count 와 일치하는지 확인
-- 3. wish_stats_total 이 현재 wish_stats_hourly 누적 조회 의미와도 일치하는지 확인
-- 주의:
-- - counter_key 이름은 legacy 로 RAW_* 를 유지하지만 실제 의미는 wish_stats_source 기준이다.
-- - ACTIVE 였다가 나중에 HIDDEN 으로 바뀌는 wish 차감은 아직 미구현 상태다.
-- 판정:
-- - mismatch query 결과가 0 rows 이면 PASS
-- - row 가 나오면 그 row 가 바로 불일치 지점이다

-- 0) 기본 row 수 확인
SELECT 'wish_live_counter' AS table_name, COUNT(*) AS row_count
FROM wish_live_counter
UNION ALL
SELECT 'wish_stats_total' AS table_name, COUNT(*) AS row_count
FROM wish_stats_total;

-- 1) wish_live_counter vs wish_stats_source(counted=true) 비교
-- 기대:
-- - 0 rows = PASS
WITH source_event_counts AS (
    SELECT
        wss.event_id,
        COUNT(*)::BIGINT AS source_total,
        COUNT(*) FILTER (WHERE wss.recipient_type = 'USER')::BIGINT AS source_user_total,
        COUNT(*) FILTER (WHERE wss.recipient_type = 'TARGET')::BIGINT AS source_target_total
    FROM wish_stats_source wss
    WHERE wss.counted = TRUE
    GROUP BY wss.event_id
),
expected AS (
    SELECT
        sec.event_id,
        v.counter_key,
        v.counter_value
    FROM source_event_counts sec
    CROSS JOIN LATERAL (
        VALUES
            ('RAW_TOTAL', sec.source_total),
            ('RAW_USER_TOTAL', sec.source_user_total),
            ('RAW_TARGET_TOTAL', sec.source_target_total)
    ) AS v(counter_key, counter_value)
),
actual AS (
    SELECT
        event_id,
        counter_key,
        counter_value
    FROM wish_live_counter
)
SELECT
    COALESCE(e.event_id, a.event_id) AS event_id,
    COALESCE(e.counter_key, a.counter_key) AS counter_key,
    e.counter_value AS expected_value,
    a.counter_value AS actual_value
FROM expected e
FULL OUTER JOIN actual a
    ON a.event_id = e.event_id
   AND a.counter_key = e.counter_key
WHERE COALESCE(e.counter_value, -1) <> COALESCE(a.counter_value, -1)
ORDER BY 1, 2;

-- 2) wish_live_counter 내부 무결성 확인
-- 기대:
-- - 0 rows = PASS
WITH counter_pivot AS (
    SELECT
        event_id,
        MAX(CASE WHEN counter_key = 'RAW_TOTAL' THEN counter_value END) AS source_total,
        MAX(CASE WHEN counter_key = 'RAW_USER_TOTAL' THEN counter_value END) AS source_user_total,
        MAX(CASE WHEN counter_key = 'RAW_TARGET_TOTAL' THEN counter_value END) AS source_target_total
    FROM wish_live_counter
    GROUP BY event_id
)
SELECT
    event_id,
    source_total,
    source_user_total,
    source_target_total,
    COALESCE(source_user_total, 0) + COALESCE(source_target_total, 0) AS expected_total
FROM counter_pivot
WHERE source_total IS DISTINCT FROM COALESCE(source_user_total, 0) + COALESCE(source_target_total, 0)
ORDER BY event_id;

-- 3) wish_stats_total vs wish_stats_source(counted=true) 비교
-- 기대:
-- - 0 rows = PASS
WITH expected AS (
    SELECT
        event_id,
        recipient_type,
        0::BIGINT AS country_id,
        0::BIGINT AS category_id,
        COUNT(*)::BIGINT AS wish_count
    FROM wish_stats_source
    WHERE counted = TRUE
    GROUP BY event_id, recipient_type

    UNION ALL

    SELECT
        event_id,
        recipient_type,
        country_id,
        0::BIGINT AS category_id,
        COUNT(*)::BIGINT AS wish_count
    FROM wish_stats_source
    WHERE counted = TRUE
    GROUP BY event_id, recipient_type, country_id

    UNION ALL

    SELECT
        event_id,
        recipient_type,
        country_id,
        category_id,
        COUNT(*)::BIGINT AS wish_count
    FROM wish_stats_source
    WHERE counted = TRUE
      AND category_id IS NOT NULL
    GROUP BY event_id, recipient_type, country_id, category_id
),
actual AS (
    SELECT
        event_id,
        recipient_type,
        country_id,
        category_id,
        wish_count
    FROM wish_stats_total
)
SELECT
    COALESCE(e.event_id, a.event_id) AS event_id,
    COALESCE(e.recipient_type, a.recipient_type) AS recipient_type,
    COALESCE(e.country_id, a.country_id) AS country_id,
    COALESCE(e.category_id, a.category_id) AS category_id,
    e.wish_count AS expected_value,
    a.wish_count AS actual_value
FROM expected e
FULL OUTER JOIN actual a
    ON a.event_id = e.event_id
   AND a.recipient_type = e.recipient_type
   AND a.country_id = e.country_id
   AND a.category_id = e.category_id
WHERE COALESCE(e.wish_count, -1) <> COALESCE(a.wish_count, -1)
ORDER BY 1, 2, 3, 4;

-- 4) overview/source 기준 전체 누적과 total aggregate 일치 확인
-- 기대:
-- - live counter 전체값과 total aggregate 전체값 모두 source(counted=true) 와 맞아야 한다.
-- - 0 rows = PASS
WITH source_total AS (
    SELECT
        event_id,
        COUNT(*)::BIGINT AS expected_total
    FROM wish_stats_source
    WHERE counted = TRUE
    GROUP BY event_id
),
stats_total_overall AS (
    SELECT
        event_id,
        SUM(wish_count)::BIGINT AS actual_total
    FROM wish_stats_total
    WHERE country_id = 0
      AND category_id = 0
    GROUP BY event_id
)
SELECT
    COALESCE(s.event_id, t.event_id) AS event_id,
    s.expected_total,
    t.actual_total
FROM source_total s
FULL OUTER JOIN stats_total_overall t
    ON t.event_id = s.event_id
WHERE COALESCE(s.expected_total, -1) <> COALESCE(t.actual_total, -1)
ORDER BY 1;

-- 5) 나라별 누적값이 기존 hourly 누적 조회 의미와 같은지 확인
-- 기대:
-- - 0 rows = PASS
WITH expected AS (
    SELECT
        event_id,
        recipient_type,
        country_id,
        SUM(wish_count)::BIGINT AS wish_count
    FROM wish_stats_hourly
    WHERE country_id <> 0
      AND category_id = 0
    GROUP BY event_id, recipient_type, country_id
),
actual AS (
    SELECT
        event_id,
        recipient_type,
        country_id,
        wish_count
    FROM wish_stats_total
    WHERE country_id <> 0
      AND category_id = 0
)
SELECT
    COALESCE(e.event_id, a.event_id) AS event_id,
    COALESCE(e.recipient_type, a.recipient_type) AS recipient_type,
    COALESCE(e.country_id, a.country_id) AS country_id,
    e.wish_count AS expected_value,
    a.wish_count AS actual_value
FROM expected e
FULL OUTER JOIN actual a
    ON a.event_id = e.event_id
   AND a.recipient_type = e.recipient_type
   AND a.country_id = e.country_id
WHERE COALESCE(e.wish_count, -1) <> COALESCE(a.wish_count, -1)
ORDER BY 1, 2, 3;

-- 6) 나라 안 카테고리 누적값이 기존 hourly 누적 조회 의미와 같은지 확인
-- 기대:
-- - 0 rows = PASS
WITH expected AS (
    SELECT
        event_id,
        recipient_type,
        country_id,
        category_id,
        SUM(wish_count)::BIGINT AS wish_count
    FROM wish_stats_hourly
    WHERE country_id <> 0
      AND category_id <> 0
    GROUP BY event_id, recipient_type, country_id, category_id
),
actual AS (
    SELECT
        event_id,
        recipient_type,
        country_id,
        category_id,
        wish_count
    FROM wish_stats_total
    WHERE country_id <> 0
      AND category_id <> 0
)
SELECT
    COALESCE(e.event_id, a.event_id) AS event_id,
    COALESCE(e.recipient_type, a.recipient_type) AS recipient_type,
    COALESCE(e.country_id, a.country_id) AS country_id,
    COALESCE(e.category_id, a.category_id) AS category_id,
    e.wish_count AS expected_value,
    a.wish_count AS actual_value
FROM expected e
FULL OUTER JOIN actual a
    ON a.event_id = e.event_id
   AND a.recipient_type = e.recipient_type
   AND a.country_id = e.country_id
   AND a.category_id = e.category_id
WHERE COALESCE(e.wish_count, -1) <> COALESCE(a.wish_count, -1)
ORDER BY 1, 2, 3, 4;

-- 7) quick snapshot - wish_live_counter
SELECT *
FROM wish_live_counter
ORDER BY event_id, counter_key;

-- 8) quick snapshot - wish_stats_total
SELECT *
FROM wish_stats_total
ORDER BY event_id, recipient_type, country_id, category_id
LIMIT 200;
