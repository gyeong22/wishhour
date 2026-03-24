BEGIN;

CREATE INDEX IF NOT EXISTS idx_wish_stats_source_event_counted_true
    ON wish_stats_source (event_id)
    WHERE counted = TRUE;

INSERT INTO wish_stats_source (
    wish_id,
    event_id,
    bucket_hour,
    counted,
    counted_at,
    invalidated_at,
    country_id,
    recipient_type,
    recipient_target_id,
    recipient_user_id,
    category_id,
    created_at,
    updated_at
)
SELECT
    w.wish_id,
    w.event_id,
    date_trunc('hour', COALESCE(w.created_at, NOW())),
    TRUE,
    COALESCE(w.created_at, NOW()),
    NULL,
    COALESCE(w.country_id, 410),
    w.recipient_type,
    w.recipient_target_id,
    w.recipient_user_id,
    CASE
        WHEN w.recipient_type = 'USER' THEN NULL
        ELSE t.category_id
    END,
    COALESCE(w.created_at, NOW()),
    COALESCE(w.updated_at, w.created_at, NOW())
FROM wish w
LEFT JOIN target t
    ON t.target_id = w.recipient_target_id
WHERE w.status = 'ACTIVE'
ON CONFLICT (wish_id) DO NOTHING;

COMMIT;
