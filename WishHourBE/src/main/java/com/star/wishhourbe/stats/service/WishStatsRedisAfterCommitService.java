package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.event.WishActivatedRedisStatsEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Service
@RequiredArgsConstructor
public class WishStatsRedisAfterCommitService {

    private final StatsAggregationService statsAggregationService;

    /**
     * 소원(Wish)이 ACTIVE 상태로 변경된 직후 Redis 통계를 실시간으로 집계하는 리스너.
     *
     * <h3>실행 시점</h3>
     * {@code @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)}
     * - Wish 엔티티 저장 트랜잭션이 DB에 commit된 직후에만 실행
     * - 트랜잭션 롤백 시 실행되지 않음 (통계 일관성 보장)
     * - 순차적 처리 (다른 이벤트와 순서 보장)
     *
     * <h3>처리 내용</h3>
     * 소원 활성화 이벤트({@link WishActivatedRedisStatsEvent})를 받아:
     * 1. 이벤트 ID (eventId): 어느 이벤트(어스아워)인지
     * 2. 국가 ID (countryId): 어느 국가에서 생성된 소원인지
     * 3. 활성화 시각 (activatedAt): Instant(UTC) - KST 변환은 StatsAggregationService에서 처리
     *
     * 위 정보를 통해 Redis의 실시간 카운터를 증가시킴:
     * - 전체 소원 수 (TOTAL)
     * - 시간대별 카운터 (hour key: "stats:hour:2026040215")
     * - 이벤트별 카운터 (event key: "stats:event:{eventId}:hour:2026040215")
     * - 국가별 카운터
     *
     * <h3>시간대 처리</h3>
     * - 입력: {@code event.activatedAt()} = Instant (UTC 기준 절대 시각)
     * - 처리: {@code StatsAggregationService}에서 LocalDateTime.ofInstant(..., Asia/Seoul)로 KST 변환
     * - Redis 키: KST 기반 hour 포맷 (UTC가 아님)
     *
     * <h3>설계 의도</h3>
     * - 쓰기 경로(write path): DB 커밋 확실 후 통계 반영
     * - 읽기 경로(read path): StatsQueryService가 Redis에서 조회
     * - 분리: DB 쓰기 실패 시 통계가 엉키지 않도록 설계
     *
     * @param event 소원 활성화 이벤트 (eventId, countryId, activatedAt 포함)
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onWishActivated(WishActivatedRedisStatsEvent event) {
        statsAggregationService.onWishActivated(event.eventId(), event.countryId(), event.activatedAt());
    }
}
