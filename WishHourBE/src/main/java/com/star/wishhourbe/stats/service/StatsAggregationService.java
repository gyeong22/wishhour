package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.redis.StatsRedisKeys;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * Write-side aggregation service.
 * Called when wish status becomes ACTIVE.
 */
@Service
public class StatsAggregationService {

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private final StringRedisTemplate redis;

    private final Duration hourTtl = Duration.ofDays(14);

    public StatsAggregationService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public void onWishActivated(long eventId, long countryId, Instant activatedAt) {
        LocalDateTime kst = LocalDateTime.ofInstant(activatedAt, KST);

        // Legacy global counters are kept to avoid abrupt runtime drift while
        // the stats APIs move to event-scoped keys.
        redis.opsForValue().increment(StatsRedisKeys.TOTAL);
        incrementWithTtlIfFirstCreate(StatsRedisKeys.hourKey(kst), hourTtl);
        redis.opsForValue().increment(StatsRedisKeys.countryKey(countryId));

        // Primary event-scoped counters used by the current stats design.
        redis.opsForValue().increment(StatsRedisKeys.eventTotalKey(eventId));
        incrementWithTtlIfFirstCreate(StatsRedisKeys.eventHourKey(eventId, kst), hourTtl);
        redis.opsForValue().increment(StatsRedisKeys.eventCountryKey(eventId, countryId));
    }

    private void incrementWithTtlIfFirstCreate(String key, Duration ttl) {
        Long v = redis.opsForValue().increment(key);
        // Set TTL only when key is created first time.
        if (v != null && v == 1L) {
            redis.expire(key, ttl);
        }
    }
}
