BEGIN;

CREATE TABLE IF NOT EXISTS wish_stats_source (
    wish_id BIGINT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    bucket_hour TIMESTAMPTZ NOT NULL,
    counted BOOLEAN NOT NULL DEFAULT TRUE,
    counted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    invalidated_at TIMESTAMPTZ NULL,
    country_id BIGINT NOT NULL,
    recipient_type VARCHAR(20) NOT NULL,
    recipient_target_id BIGINT NULL,
    recipient_user_id BIGINT NULL,
    category_id BIGINT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NULL DEFAULT NOW(),
    CONSTRAINT chk_wish_stats_source_counted
        CHECK (counted = TRUE OR invalidated_at IS NOT NULL),
    CONSTRAINT chk_wish_stats_source_recipient
        CHECK (
            (recipient_type = 'TARGET' AND recipient_target_id IS NOT NULL AND recipient_user_id IS NULL)
            OR
            (recipient_type = 'USER' AND recipient_user_id IS NOT NULL AND recipient_target_id IS NULL)
        )
);

CREATE INDEX IF NOT EXISTS idx_wish_stats_source_event_bucket
    ON wish_stats_source (event_id, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_source_event_country_category_bucket
    ON wish_stats_source (event_id, country_id, category_id, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_source_event_target
    ON wish_stats_source (event_id, recipient_target_id);

CREATE TABLE IF NOT EXISTS wish_stats_hourly (
    event_id BIGINT NOT NULL,
    bucket_hour TIMESTAMPTZ NOT NULL,
    country_id BIGINT NOT NULL DEFAULT 0,
    category_id BIGINT NOT NULL DEFAULT 0,
    wish_count BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NULL DEFAULT NOW(),
    CONSTRAINT pk_wish_stats_hourly PRIMARY KEY (event_id, bucket_hour, country_id, category_id),
    CONSTRAINT chk_wish_stats_hourly_count_non_negative CHECK (wish_count >= 0),
    CONSTRAINT chk_wish_stats_hourly_country_non_negative CHECK (country_id >= 0),
    CONSTRAINT chk_wish_stats_hourly_category_non_negative CHECK (category_id >= 0),
    CONSTRAINT chk_wish_stats_hourly_category_requires_country
        CHECK (category_id = 0 OR country_id <> 0)
);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_bucket
    ON wish_stats_hourly (event_id, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_country_bucket
    ON wish_stats_hourly (event_id, country_id, bucket_hour);

CREATE INDEX IF NOT EXISTS idx_wish_stats_hourly_event_country_category_bucket
    ON wish_stats_hourly (event_id, country_id, category_id, bucket_hour);

CREATE TABLE IF NOT EXISTS wish_stats_target (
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

CREATE INDEX IF NOT EXISTS idx_wish_stats_target_event_category_count
    ON wish_stats_target (event_id, category_id, wish_count DESC, target_id);

CREATE INDEX IF NOT EXISTS idx_wish_stats_target_event_count
    ON wish_stats_target (event_id, wish_count DESC, target_id);

COMMIT;
