package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.event.WishActivatedRedisStatsEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WishStatsRedisAfterCommitService {

    private static final ZoneId STATS_ZONE = ZoneId.of("Asia/Seoul");

    private final StatsAggregationService statsAggregationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onWishActivated(WishActivatedRedisStatsEvent event) {
        // kjs: 트랜잭션 commit 이후에만 Redis 실시간 집계를 반영한다.
        LocalDateTime activatedAt = LocalDateTime.ofInstant(event.activatedAt(), STATS_ZONE);
        statsAggregationService.onWishActivated(event.eventId(), event.countryId(), activatedAt);
    }
}
