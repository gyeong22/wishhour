package com.star.wishhourbe.outbox.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(
        name = "outbox_event",
        indexes = {
                @Index(name = "idx_outbox_status_retry", columnList = "status,next_retry_at"),
                @Index(name = "idx_outbox_aggregate", columnList = "aggregate_type,aggregate_id")
        }
)
@Getter
@NoArgsConstructor
public class OutboxEvent extends BaseEntity {

    @Column(name = "aggregate_type", nullable = false, length = 50)
    private String aggregateType;

    @Column(name = "aggregate_id", nullable = false)
    private Long aggregateId;

    @Column(name = "event_type", nullable = false, length = 100)
    private String eventType;

    @Column(name = "payload", nullable = false, columnDefinition = "TEXT")
    private String payload;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private OutboxEventStatus status;

    @Column(name = "attempts", nullable = false)
    private int attempts;

    @Column(name = "next_retry_at", nullable = false)
    private Instant nextRetryAt;

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    @Builder
    public OutboxEvent(
            String aggregateType,
            Long aggregateId,
            String eventType,
            String payload,
            OutboxEventStatus status,
            int attempts,
            Instant nextRetryAt
    ) {
        this.aggregateType = aggregateType;
        this.aggregateId = aggregateId;
        this.eventType = eventType;
        this.payload = payload;
        this.status = status;
        this.attempts = attempts;
        this.nextRetryAt = nextRetryAt;
    }

    public void markSent(Instant sentAt) {
        this.status = OutboxEventStatus.SENT;
        this.sentAt = sentAt;
        this.lastError = null;
    }

    public void markFailed(Instant nextRetryAt, String errorMessage) {
        this.status = OutboxEventStatus.FAILED;
        this.attempts += 1;
        this.nextRetryAt = nextRetryAt;
        this.lastError = errorMessage;
    }

    public void retry(Instant nextRetryAt) {
        this.status = OutboxEventStatus.PENDING;
        this.nextRetryAt = nextRetryAt;
    }
}

