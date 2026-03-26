BEGIN;

DROP TABLE IF EXISTS wish_stats_target;

ALTER TABLE IF EXISTS wish_target_stats RENAME TO wish_target_stats_legacy;

CREATE TABLE wish_stats_target (
    event_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    target_id BIGINT NOT NULL,
    wish_count BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NULL DEFAULT NOW(),
    CONSTRAINT pk_wish_stats_target PRIMARY KEY (event_id, category_id, target_id),
    CONSTRAINT chk_wish_stats_target_count_non_negative CHECK (wish_count >= 0),
    CONSTRAINT chk_wish_stats_target_category_positive CHECK (category_id > 0)
);

INSERT INTO wish_stats_target (
    event_id,
    category_id,
    target_id,
    wish_count,
    created_at,
    updated_at
)
SELECT
    event_id,
    category_id,
    recipient_target_id AS target_id,
    COUNT(*)::BIGINT AS wish_count,
    NOW(),
    NOW()
FROM wish_stats_source
WHERE counted = TRUE
  AND recipient_type = 'TARGET'
  AND recipient_target_id IS NOT NULL
  AND category_id IS NOT NULL
GROUP BY event_id, category_id, recipient_target_id;

CREATE INDEX IF NOT EXISTS idx_wish_stats_target_event_category_count
    ON wish_stats_target (event_id, category_id, wish_count DESC, target_id);

CREATE INDEX IF NOT EXISTS idx_wish_stats_target_event_count
    ON wish_stats_target (event_id, wish_count DESC, target_id);

COMMIT;
