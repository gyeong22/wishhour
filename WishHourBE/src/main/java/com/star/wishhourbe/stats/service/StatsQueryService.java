package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsOverviewResponse;
import com.star.wishhourbe.stats.dto.TimelinePoint;
import com.star.wishhourbe.stats.entity.WishLiveCounter;
import com.star.wishhourbe.stats.entity.WishLiveCounterKey;
import com.star.wishhourbe.stats.redis.StatsRedisKeys;
import com.star.wishhourbe.stats.repository.WishLiveCounterRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Read-side query service.
 * Overview reads wish_live_counter and timeline keeps using Redis hour buckets.
 */
@Service
public class StatsQueryService {

    private final StringRedisTemplate redis;
    private final WishLiveCounterRepository wishLiveCounterRepository;
    private static final ZoneId STATS_ZONE = ZoneId.of("Asia/Seoul");

    public StatsQueryService(StringRedisTemplate redis, WishLiveCounterRepository wishLiveCounterRepository) {
        this.redis = redis;
        this.wishLiveCounterRepository = wishLiveCounterRepository;
    }

    public StatsOverviewResponse getOverview(long eventId) {
        Map<String, Long> counterMap = wishLiveCounterRepository.findByIdEventId(eventId).stream()
                .collect(Collectors.toMap(
                        counter -> counter.getId().getCounterKey(),
                        WishLiveCounter::getCounterValue,
                        (left, right) -> right
                ));

        long total = counterMap.getOrDefault(WishLiveCounterKey.RAW_TOTAL.name(), 0L);
        long userTotal = counterMap.getOrDefault(WishLiveCounterKey.RAW_USER_TOTAL.name(), 0L);
        long targetTotal = counterMap.getOrDefault(WishLiveCounterKey.RAW_TARGET_TOTAL.name(), 0L);

        return new StatsOverviewResponse(eventId, total, userTotal, targetTotal);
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
}
