BEGIN;

-- source(counted=true) 기준 카드 숫자 snapshot 재구성 SQL
-- 의미:
-- - RAW_TOTAL: counted=true 기준 전체 집계 대상 소원 수
-- - RAW_USER_TOTAL: counted=true 기준 USER 소원 수
-- - RAW_TARGET_TOTAL: counted=true 기준 TARGET 소원 수
-- 주의:
-- - counter_key 이름은 legacy 로 RAW_* 를 유지하지만 실제 의미는 wish_stats_source 기준이다.
-- - ACTIVE 였다가 나중에 HIDDEN 으로 바뀌는 wish 차감은 아직 미구현 상태다.
-- - 운영 DB에서 앱 read path 전환 전에 직접 실행하는 것을 전제로 둔다.

TRUNCATE TABLE wish_live_counter;

WITH source_event_counts AS (
    SELECT
        wss.event_id,
        COUNT(*) AS source_total,
        COUNT(*) FILTER (WHERE wss.recipient_type = 'USER') AS source_user_total,
        COUNT(*) FILTER (WHERE wss.recipient_type = 'TARGET') AS source_target_total
    FROM wish_stats_source wss
    WHERE wss.counted = TRUE
    GROUP BY wss.event_id
)
INSERT INTO wish_live_counter (
    event_id,
    counter_key,
    counter_value,
    created_at,
    updated_at
)
SELECT
    sec.event_id,
    v.counter_key,
    v.counter_value,
    NOW(),
    NOW()
FROM source_event_counts sec
CROSS JOIN LATERAL (
    VALUES
        ('RAW_TOTAL', sec.source_total),
        ('RAW_USER_TOTAL', sec.source_user_total),
        ('RAW_TARGET_TOTAL', sec.source_target_total)
) AS v(counter_key, counter_value);

COMMIT;
