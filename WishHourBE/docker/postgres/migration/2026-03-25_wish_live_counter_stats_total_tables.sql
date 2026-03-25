BEGIN;

-- 2026-03-25 기준:
-- live counter 는 raw 기준 카드 숫자 전용이다.
-- stats total 은 source(counted=true) 기준 누적 분포 aggregate 다.
-- 둘 다 기존 source/hourly 를 대체하지 않고 additive 하게 추가한다.

CREATE TABLE IF NOT EXISTS wish_live_counter (
    event_id BIGINT NOT NULL,
    counter_key VARCHAR(50) NOT NULL,
    counter_value BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NULL DEFAULT NOW(),
    CONSTRAINT pk_wish_live_counter PRIMARY KEY (event_id, counter_key),
    CONSTRAINT chk_wish_live_counter_value_non_negative CHECK (counter_value >= 0)
);

CREATE TABLE IF NOT EXISTS wish_stats_total (
    event_id BIGINT NOT NULL,
    recipient_type VARCHAR(20) NOT NULL,
    country_id BIGINT NOT NULL DEFAULT 0,
    category_id BIGINT NOT NULL DEFAULT 0,
    wish_count BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NULL DEFAULT NOW(),
    CONSTRAINT pk_wish_stats_total PRIMARY KEY (event_id, recipient_type, country_id, category_id),
    CONSTRAINT chk_wish_stats_total_count_non_negative CHECK (wish_count >= 0),
    CONSTRAINT chk_wish_stats_total_country_non_negative CHECK (country_id >= 0),
    CONSTRAINT chk_wish_stats_total_category_non_negative CHECK (category_id >= 0),
    CONSTRAINT chk_wish_stats_total_recipient
        CHECK (recipient_type IN ('USER', 'TARGET')),
    CONSTRAINT chk_wish_stats_total_category_requires_country
        CHECK (category_id = 0 OR country_id <> 0)
);

CREATE INDEX IF NOT EXISTS idx_wish_stats_total_event_recipient
    ON wish_stats_total (event_id, recipient_type);

CREATE INDEX IF NOT EXISTS idx_wish_stats_total_event_recipient_country
    ON wish_stats_total (event_id, recipient_type, country_id);

CREATE INDEX IF NOT EXISTS idx_wish_stats_total_event_recipient_country_category
    ON wish_stats_total (event_id, recipient_type, country_id, category_id);

COMMIT;
