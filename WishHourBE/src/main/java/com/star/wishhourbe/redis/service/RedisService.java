package com.star.wishhourbe.redis.service;

import com.star.wishhourbe.redis.template.RedisValueTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RedisService {

    private final RedisValueTemplate redisTemplate;

    // Duration 만료시간 없이 진행하고 싶으면 ttl에 null을 넣어서 넘겨주면 됩니다.
    public void save(String key, String value, Duration ttl) {
        redisTemplate.set(key, value, ttl);
    }

    public Optional<String> get(String key) {
        return redisTemplate.get(key);
    }

    public List<String> multiGet(List<String> keys) {
        return redisTemplate.multiGet(keys);
    }

    public void delete(String key) {
        redisTemplate.delete(key);
    }

    public boolean exists(String key) {
        return redisTemplate.hasKey(key);
    }

    public boolean expire(String key, Duration ttl) {
        return redisTemplate.expire(key, ttl);
    }

    public boolean saveIfAbsent(String key, String value, Duration ttl) {
        return redisTemplate.setIfAbsent(key, value, ttl);
    }

    public long increment(String key) {
        Long result = redisTemplate.increment(key);
        return result == null ? 0L : result;
    }

    public long incrementBy(String key, long delta) {
        Long result = redisTemplate.incrementBy(key, delta);
        return result == null ? 0L : result;
    }

    public long addToSet(String key, String... members) {
        Long result = redisTemplate.addToSet(key, members);
        return result == null ? 0L : result;
    }

    public long removeFromSet(String key, String... members) {
        Long result = redisTemplate.removeFromSet(key, members);
        return result == null ? 0L : result;
    }

    public Set<String> getSetMembers(String key) {
        return redisTemplate.getSetMembers(key);
    }

    public Optional<String> hashGet(String key, String hashKey) {
        return redisTemplate.hGet(key, hashKey);
    }

    public void hashPut(String key, String hashKey, String value) {
        redisTemplate.hPut(key, hashKey, value);
    }

    public boolean hashPutIfAbsent(String key, String hashKey, String value) {
        return redisTemplate.hPutIfAbsent(key, hashKey, value);
    }

    public void hashPutAll(String key, Map<String, String> values) {
        redisTemplate.hPutAll(key, values);
    }

    public Map<String, String> hashEntries(String key) {
        return redisTemplate.hEntries(key);
    }

    public long hashDelete(String key, String... hashKeys) {
        Long result = redisTemplate.hDelete(key, hashKeys);
        return result == null ? 0L : result;
    }

    public double zIncrementScore(String key, String member, double delta) {
        Double score = redisTemplate.zIncrementScore(key, member, delta);
        return score == null ? 0.0d : score;
    }

    public List<ZSetEntry> zTopWithScores(String key, int size) {
        if (size <= 0) {
            return List.of();
        }

        Set<ZSetOperations.TypedTuple<String>> tuples =
                redisTemplate.zReverseRangeWithScores(key, 0, size - 1);

        if (tuples.isEmpty()) {
            return List.of();
        }

        List<ZSetEntry> results = new ArrayList<>();
        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            if (tuple.getValue() == null || tuple.getScore() == null) {
                continue;
            }
            results.add(new ZSetEntry(tuple.getValue(), tuple.getScore()));
        }
        return results;
    }

    public record ZSetEntry(String value, double score) {
    }
}
