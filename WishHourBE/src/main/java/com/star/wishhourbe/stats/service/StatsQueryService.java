package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.TimelinePoint;
import com.star.wishhourbe.stats.redis.StatsRedisKeys;
import com.star.wishhourbe.stats.repository.WishStatsSourceRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

/**
 * Read-side query service.
 * Overview follows wish_stats_source counted rows and synchronizes the
 * event total Redis key. Timeline keeps using Redis hour buckets.
 */
@Service
public class StatsQueryService {

    private final StringRedisTemplate redis;
    private final WishStatsSourceRepository wishStatsSourceRepository;
    private static final ZoneId STATS_ZONE = ZoneId.of("Asia/Seoul");

    public StatsQueryService(StringRedisTemplate redis, WishStatsSourceRepository wishStatsSourceRepository) {
        this.redis = redis;
        this.wishStatsSourceRepository = wishStatsSourceRepository;
    }

    public long getTotal(long eventId) {
        long total = wishStatsSourceRepository.countByEventIdAndCountedTrue(eventId);
        synchronizeEventTotalKey(eventId, total);
        return total;
    }

    public List<TimelinePoint> getTimeline(long eventId, int size) {
        LocalDateTime now = LocalDateTime.now(STATS_ZONE).withMinute(0).withSecond(0).withNano(0);
        List<String> keys = new ArrayList<>(size);
        List<LocalDateTime> buckets = new ArrayList<>(size);
        for (int i = size - 1; i >= 0; i--) {
            LocalDateTime bucket = now.minusHours(i);
            buckets.add(bucket);
            keys.add(StatsRedisKeys.eventHourKey(eventId, bucket));
        }

        List<String> values = redis.opsForValue().multiGet(keys);

        List<TimelinePoint> result = new ArrayList<>(size);
        for (int i = 0; i < buckets.size(); i++) {
            LocalDateTime bucket = buckets.get(i);
            String val = values != null ? values.get(i) : null;
            long count = (val == null) ? 0L : Long.parseLong(val);
            result.add(new TimelinePoint(bucket.atZone(STATS_ZONE).toOffsetDateTime().toString(), count));
        }
        return result;
    }

    private void synchronizeEventTotalKey(long eventId, long total) {
        String key = StatsRedisKeys.eventTotalKey(eventId);
        String nextValue = Long.toString(total);
        String currentValue = redis.opsForValue().get(key);

        if (!nextValue.equals(currentValue)) {
            redis.opsForValue().set(key, nextValue);
        }
    }
}
