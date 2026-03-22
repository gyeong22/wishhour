package com.star.wishhourbe.stats.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@Entity
@Table(name = "wish_stats_source")
@Getter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class WishStatsSource {

    @Id
    @Column(name = "wish_id", nullable = false)
    private Long wishId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Column(name = "bucket_hour", nullable = false)
    private Instant bucketHour;

    @Column(name = "counted", nullable = false)
    private boolean counted;

    @Column(name = "counted_at", nullable = false)
    private Instant countedAt;

    @Column(name = "invalidated_at")
    private Instant invalidatedAt;

    @Column(name = "country_id", nullable = false)
    private Long countryId;

    @Column(name = "recipient_type", nullable = false, length = 20)
    private String recipientType;

    @Column(name = "recipient_target_id")
    private Long recipientTargetId;

    @Column(name = "recipient_user_id")
    private Long recipientUserId;

    @Column(name = "category_id")
    private Long categoryId;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Builder
    public WishStatsSource(
            Long wishId,
            Long eventId,
            Instant bucketHour,
            boolean counted,
            Instant countedAt,
            Instant invalidatedAt,
            Long countryId,
            String recipientType,
            Long recipientTargetId,
            Long recipientUserId,
            Long categoryId
    ) {
        this.wishId = wishId;
        this.eventId = eventId;
        this.bucketHour = bucketHour;
        this.counted = counted;
        this.countedAt = countedAt;
        this.invalidatedAt = invalidatedAt;
        this.countryId = countryId;
        this.recipientType = recipientType;
        this.recipientTargetId = recipientTargetId;
        this.recipientUserId = recipientUserId;
        this.categoryId = categoryId;
    }

    public void invalidate(Instant invalidatedAt) {
        this.counted = false;
        this.invalidatedAt = invalidatedAt;
    }
}
