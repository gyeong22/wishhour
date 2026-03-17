package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.KeywordRank;
import com.star.wishhourbe.stats.dto.TimelinePoint;
import com.star.wishhourbe.stats.redis.StatsRedisKeys;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Read-side query service.
 * Reads only Redis, no DB GROUP BY.
 */
@Service
public class StatsQueryService {

    private final StringRedisTemplate redis;

    private static final DateTimeFormatter MINUTE_FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmm");
    private static final DateTimeFormatter HOUR_FMT = DateTimeFormatter.ofPattern("yyyyMMddHH");

    public StatsQueryService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public long getTotal() {
        String v = redis.opsForValue().get(StatsRedisKeys.TOTAL);
        return v == null ? 0L : Long.parseLong(v);
    }

    public List<TimelinePoint> getTimeline(String unit, int size) {
        LocalDateTime now = LocalDateTime.now();
        List<String> keys = new ArrayList<>(size);

        if ("hour".equalsIgnoreCase(unit)) {
            for (int i = size - 1; i >= 0; i--) {
                keys.add("stats:hour:" + now.minusHours(i).format(HOUR_FMT));
            }
        } else {
            for (int i = size - 1; i >= 0; i--) {
                keys.add("stats:minute:" + now.minusMinutes(i).format(MINUTE_FMT));
            }
        }

        List<String> values = redis.opsForValue().multiGet(keys);

        List<TimelinePoint> result = new ArrayList<>(size);
        for (int i = 0; i < keys.size(); i++) {
            String key = keys.get(i);
            String bucket = key.substring(key.lastIndexOf(':') + 1);
            String val = values != null ? values.get(i) : null;
            long count = (val == null) ? 0L : Long.parseLong(val);
            result.add(new TimelinePoint(bucket, count));
        }
        return result;
    }

    public List<KeywordRank> getTopKeywords(int size) {
        Set<ZSetOperations.TypedTuple<String>> tuples =
                redis.opsForZSet().reverseRangeWithScores(StatsRedisKeys.KW_ZSET, 0, size - 1);

        if (tuples == null || tuples.isEmpty()) return List.of();

        List<KeywordRank> result = new ArrayList<>();
        for (ZSetOperations.TypedTuple<String> t : tuples) {
            if (t.getValue() == null || t.getScore() == null) continue;
            long keywordId = Long.parseLong(t.getValue());
            result.add(new KeywordRank(keywordId, t.getScore()));
        }
        return result;
    }
}