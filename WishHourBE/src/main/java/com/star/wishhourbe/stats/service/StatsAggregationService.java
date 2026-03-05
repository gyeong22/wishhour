package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.redis.StatsRedisKeys;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Write-side aggregation service.
 * Called when wish status becomes ACTIVE.
 */
@Service
public class StatsAggregationService {

    private final StringRedisTemplate redis;

    private final Duration minuteTtl = Duration.ofDays(3);
    private final Duration hourTtl = Duration.ofDays(14);

    public StatsAggregationService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public void onWishActivated(long countryId, List<Long> keywordIds, LocalDateTime activatedAt) {
        // 1) global total
        redis.opsForValue().increment(StatsRedisKeys.TOTAL);

        // 2) time buckets
        incrementWithTtlIfFirstCreate(StatsRedisKeys.minuteKey(activatedAt), minuteTtl);
        incrementWithTtlIfFirstCreate(StatsRedisKeys.hourKey(activatedAt), hourTtl);

        // 3) country counter
        redis.opsForValue().increment(StatsRedisKeys.countryKey(countryId));

        // 4) keyword ranking (ZSET)
        if (keywordIds != null) {
            for (Long kwId : keywordIds) {
                if (kwId == null) continue;
                redis.opsForZSet().incrementScore(StatsRedisKeys.KW_ZSET, String.valueOf(kwId), 1.0);
            }
        }
    }

    private void incrementWithTtlIfFirstCreate(String key, Duration ttl) {
        Long v = redis.opsForValue().increment(key);
        // Set TTL only when key is created first time.
        if (v != null && v == 1L) {
            redis.expire(key, ttl);
        }
    }
}