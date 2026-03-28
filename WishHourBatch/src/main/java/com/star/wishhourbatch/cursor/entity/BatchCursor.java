package com.star.wishhourbatch.cursor.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Getter
@Entity
@Table(name = "batch_cursor")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BatchCursor {

    @Id
    @Column(name = "job_name", nullable = false, length = 100)
    private String jobName;

    @Column(name = "last_processed_id", nullable = false)
    private Long lastProcessedId;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public BatchCursor(String jobName, Long lastProcessedId) {
        this.jobName = jobName;
        this.lastProcessedId = lastProcessedId;
    }

    public void updateLastProcessedId(Long lastProcessedId) {
        this.lastProcessedId = lastProcessedId;
    }

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = Instant.now();
    }
}
