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
@Table(name = "wish_target_stats")
@Getter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
// 2026-03-23 기준:
// 이 엔티티는 현재 핵심 집계 범위(source/hourly) 밖이다.
// 다만 기존 구현과 DB 흔적을 구분하기 위해 삭제하지 않고 남겨 둔다.
public class WishTargetStats {

    @EmbeddedId
    private WishTargetStatsId id;

    @Column(name = "wish_count", nullable = false)
    private long wishCount;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Builder
    public WishTargetStats(WishTargetStatsId id, long wishCount) {
        this.id = id;
        this.wishCount = wishCount;
    }

    public void increment(long amount) {
        this.wishCount += amount;
    }
}
