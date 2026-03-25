BEGIN;

-- source(counted=true) 기준 누적 aggregate 재구성 SQL
-- 의미:
-- - (country_id=0, category_id=0): recipientType 별 전체 누적
-- - (country_id=실제값, category_id=0): 나라별 누적
-- - (country_id=실제값, category_id=실제값): 특정 나라 안 카테고리별 누적
-- 주의:
-- - wish_stats_total 은 wish_stats_source 를 기준으로 만든다.
-- - 따라서 source 정합성이 먼저 확보되어 있어야 한다.
-- - 운영 DB에서 앱 read path 전환 전에 직접 실행하는 것을 전제로 둔다.

TRUNCATE TABLE wish_stats_total;

INSERT INTO wish_stats_total (
    event_id,
    recipient_type,
    country_id,
    category_id,
    wish_count,
    created_at,
    updated_at
)
SELECT
    event_id,
    recipient_type,
    0 AS country_id,
    0 AS category_id,
    COUNT(*) AS wish_count,
    NOW(),
    NOW()
FROM wish_stats_source
WHERE counted = TRUE
GROUP BY event_id, recipient_type

UNION ALL

SELECT
    event_id,
    recipient_type,
    country_id,
    0 AS category_id,
    COUNT(*) AS wish_count,
    NOW(),
    NOW()
FROM wish_stats_source
WHERE counted = TRUE
GROUP BY event_id, recipient_type, country_id

UNION ALL

SELECT
    event_id,
    recipient_type,
    country_id,
    category_id,
    COUNT(*) AS wish_count,
    NOW(),
    NOW()
FROM wish_stats_source
WHERE counted = TRUE
  AND category_id IS NOT NULL
GROUP BY event_id, recipient_type, country_id, category_id;

COMMIT;
