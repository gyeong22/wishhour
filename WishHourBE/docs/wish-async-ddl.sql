-- wish_raw (방법 A: idempotency_key in wish_raw)
CREATE TABLE IF NOT EXISTS wish_raw (
    id BIGINT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NULL,
    idempotency_key VARCHAR(128) NOT NULL UNIQUE,
    nickname VARCHAR(100) NOT NULL,
    content VARCHAR(1000) NOT NULL,
    recipient_type VARCHAR(20) NOT NULL,
    recipient_target_id BIGINT NULL,
    share_token VARCHAR(100) NULL,
    event_id BIGINT NULL,
    status VARCHAR(20) NOT NULL,
    processed_wish_id BIGINT NULL,
    process_error VARCHAR(1000) NULL
);

ALTER TABLE wish_raw ADD COLUMN IF NOT EXISTS recipient_type VARCHAR(20);
ALTER TABLE wish_raw ADD COLUMN IF NOT EXISTS share_token VARCHAR(100);

CREATE INDEX IF NOT EXISTS idx_wish_raw_status ON wish_raw (status);
CREATE INDEX IF NOT EXISTS idx_wish_raw_processed_wish_id ON wish_raw (processed_wish_id);

-- outbox_event
CREATE TABLE IF NOT EXISTS outbox_event (
    id BIGINT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NULL,
    aggregate_type VARCHAR(50) NOT NULL,
    aggregate_id BIGINT NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload TEXT NOT NULL,
    status VARCHAR(20) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    next_retry_at TIMESTAMPTZ NOT NULL,
    sent_at TIMESTAMPTZ NULL,
    last_error VARCHAR(1000) NULL
);

CREATE INDEX IF NOT EXISTS idx_outbox_status_retry ON outbox_event (status, next_retry_at);
CREATE INDEX IF NOT EXISTS idx_outbox_aggregate ON outbox_event (aggregate_type, aggregate_id);
