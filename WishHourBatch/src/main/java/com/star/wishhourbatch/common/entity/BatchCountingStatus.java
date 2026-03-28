package com.star.wishhourbatch.common.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

/**
 * 어스아워 이벤트별 카운팅 배치 실행 상태 관리 테이블
 * - BE의 Event 엔티티를 수정하지 않고 배치 서버가 독립적으로 상태를 관리
 */
@Entity
@Table(name = "batch_counting_status")
@EntityListeners(AuditingEntityListener.class)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchCountingStatus {

    @Id
    @Column(name = "event_id", nullable = false)
    private Long eventId;

    // 이벤트 중 실행 횟수 (최대 2회: 시작 직후 + 15분 후)
    @Column(name = "run_count", nullable = false)
    @Builder.Default
    private int runCount = 0;

    // 마지막 카운팅 실행 시각
    @Column(name = "last_counted_at")
    private Instant lastCountedAt;

    // true = 어스아워 종료 후 통계 공개 가능
    @Column(name = "ready_for_public", nullable = false)
    @Builder.Default
    private boolean readyForPublic = false;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    public void incrementRun() {
        this.runCount++;
        this.lastCountedAt = Instant.now();
    }

    public void markReadyForPublic() {
        this.readyForPublic = true;
    }
}
