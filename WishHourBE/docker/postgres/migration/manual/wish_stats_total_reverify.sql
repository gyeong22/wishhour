-- wish_stats_total 재검증 SQL
-- 목적:
-- - 기존 verify SQL의 3~6번 mismatch 쿼리만 빠르게 다시 실행한다.
-- - wish_stats_total backfill 재실행 직후 바로 붙여서 보기 위한 용도다.
-- 판정:
-- - 각 쿼리 결과가 0 rows 이면 PASS
-- - row 가 나오면 그 row 가 mismatch 지점이다

-- 3) wish_stats_total vs wish_stats_source(counted=true) 비교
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

-- 4) overview total 전환 전 확인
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
