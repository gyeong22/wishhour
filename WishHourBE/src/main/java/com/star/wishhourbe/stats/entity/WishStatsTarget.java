package com.star.wishhourbe.stats.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@Entity
@Table(name = "wish_stats_target")
@Getter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
// 카테고리 선택형 타겟 순위 aggregate.
public class WishStatsTarget {

    @EmbeddedId
    private WishStatsTargetId id;

    @Column(name = "wish_count", nullable = false)
    private long wishCount;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Builder
    public WishStatsTarget(WishStatsTargetId id, long wishCount) {
        this.id = id;
        this.wishCount = wishCount;
    }

    public void increment(long amount) {
        this.wishCount += amount;
    }
}
