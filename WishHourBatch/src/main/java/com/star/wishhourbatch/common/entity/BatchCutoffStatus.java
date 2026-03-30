package com.star.wishhourbatch.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * 키워드 카운팅 배치의 마지막 cutoff를 DB에 저장하는 엔티티
 *
 * 목적:
 * - 정기 배치(새벽 2시)와 이벤트 배치(어스아워)가 모두 같은 lastCutoff를 공유
 * - 다음 배치 실행 시 from = lastCutoff 로 설정하여 집계 구간이 끊기지 않고 연속됨
 * - 서버 재시작 후에도 인메모리 변수와 달리 유지됨
 *
 * batch_type 값:
 * - BatchCutoffStatus.KEYWORD_COUNTING = "KEYWORD_COUNTING"
 */
@Entity
@Table(name = "batch_cutoff_status")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class BatchCutoffStatus {

    public static final String KEYWORD_COUNTING = "KEYWORD_COUNTING";

    @Id
    @Column(name = "batch_type", nullable = false)
    private String batchType;

    @Column(name = "last_cutoff", nullable = false)
    private Instant lastCutoff;

    public void updateLastCutoff(Instant cutoff) {
        this.lastCutoff = cutoff;
    }
}
