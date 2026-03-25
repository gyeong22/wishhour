package com.star.wishhourbe.redis.template;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class RedisValueTemplate {

    private final StringRedisTemplate stringRedisTemplate;

    public void set(String key, String value, Duration ttl) {
        if (ttl != null && !ttl.isNegative() && !ttl.isZero()) {
            stringRedisTemplate.opsForValue().set(key, value, ttl);
            return;
        }
        stringRedisTemplate.opsForValue().set(key, value);
    }

    public Optional<String> get(String key) {
        return Optional.ofNullable(stringRedisTemplate.opsForValue().get(key));
    }

    public List<String> multiGet(List<String> keys) {
        if (keys == null || keys.isEmpty()) {
            return List.of();
        }
        List<String> values = stringRedisTemplate.opsForValue().multiGet(keys);
        return values == null ? List.of() : values;
    }

    public void delete(String key) {
        stringRedisTemplate.delete(key);
    }

    public boolean hasKey(String key) {
        Boolean hasKey = stringRedisTemplate.hasKey(key);
        return Boolean.TRUE.equals(hasKey);
    }

    public boolean expire(String key, Duration ttl) {
        if (ttl == null || ttl.isNegative() || ttl.isZero()) {
            return false;
        }
        Boolean result = stringRedisTemplate.expire(key, ttl);
        return Boolean.TRUE.equals(result);
    }

    public boolean setIfAbsent(String key, String value, Duration ttl) {
        Boolean result;
        if (ttl != null && !ttl.isNegative() && !ttl.isZero()) {
            result = stringRedisTemplate.opsForValue().setIfAbsent(key, value, ttl);
        } else {
            result = stringRedisTemplate.opsForValue().setIfAbsent(key, value);
        }
        return Boolean.TRUE.equals(result);
    }

    public Long increment(String key) {
        return stringRedisTemplate.opsForValue().increment(key);
    }

    public Long incrementBy(String key, long delta) {
        return stringRedisTemplate.opsForValue().increment(key, delta);
    }

    public Long addToSet(String key, String... members) {
        if (members == null || members.length == 0) {
            return 0L;
        }
        return stringRedisTemplate.opsForSet().add(key, members);
    }

    public Long removeFromSet(String key, String... members) {
        if (members == null || members.length == 0) {
            return 0L;
        }
        return stringRedisTemplate.opsForSet().remove(key, (Object[]) members);
    }

    public Set<String> getSetMembers(String key) {
        Set<String> members = stringRedisTemplate.opsForSet().members(key);
        return members == null ? Set.of() : members;
    }

    public Optional<String> hGet(String key, String hashKey) {
        Object value = stringRedisTemplate.opsForHash().get(key, hashKey);
        return Optional.ofNullable(value).map(String::valueOf);
    }

    public void hPut(String key, String hashKey, String value) {
        stringRedisTemplate.opsForHash().put(key, hashKey, value);
    }

    public boolean hPutIfAbsent(String key, String hashKey, String value) {
        Boolean result = stringRedisTemplate.opsForHash().putIfAbsent(key, hashKey, value);
        return Boolean.TRUE.equals(result);
    }

    public void hPutAll(String key, Map<String, String> values) {
        if (values == null || values.isEmpty()) {
            return;
        }
        stringRedisTemplate.opsForHash().putAll(key, values);
    }

    public Map<String, String> hEntries(String key) {
        Map<Object, Object> raw = stringRedisTemplate.opsForHash().entries(key);
        if (raw == null || raw.isEmpty()) {
            return Collections.emptyMap();
        }
        Map<String, String> converted = new LinkedHashMap<>(raw.size());
        for (Map.Entry<Object, Object> entry : raw.entrySet()) {
            if (entry.getKey() == null || entry.getValue() == null) {
                continue;
            }
            converted.put(String.valueOf(entry.getKey()), String.valueOf(entry.getValue()));
        }
        return converted;
    }

    public Long hDelete(String key, String... hashKeys) {
        if (hashKeys == null || hashKeys.length == 0) {
            return 0L;
        }
        return stringRedisTemplate.opsForHash().delete(key, (Object[]) hashKeys);
    }

    public Double zIncrementScore(String key, String member, double delta) {
        return stringRedisTemplate.opsForZSet().incrementScore(key, member, delta);
    }

    public Set<ZSetOperations.TypedTuple<String>> zReverseRangeWithScores(String key, long start, long end) {
        Set<ZSetOperations.TypedTuple<String>> tuples = stringRedisTemplate.opsForZSet()
                .reverseRangeWithScores(key, start, end);
        return tuples == null ? Set.of() : tuples;
    }
}
