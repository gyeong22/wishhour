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
@Table(name = "wish_live_counter")
@Getter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class WishLiveCounter {

    @EmbeddedId
    private WishLiveCounterId id;

    @Column(name = "counter_value", nullable = false)
    private long counterValue;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Builder
    public WishLiveCounter(WishLiveCounterId id, long counterValue) {
        this.id = id;
        this.counterValue = counterValue;
    }
}
