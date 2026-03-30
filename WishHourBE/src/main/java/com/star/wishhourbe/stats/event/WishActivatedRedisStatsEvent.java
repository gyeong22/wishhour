package com.star.wishhourbe.stats.event;

import java.time.Instant;

// kjs: DB projection commit 이후 Redis 실시간 집계를 연결하기 위한 이벤트
public record WishActivatedRedisStatsEvent(
        Long eventId,
        Long countryId,
        Instant activatedAt
) {
}
