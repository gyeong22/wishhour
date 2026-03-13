package com.star.wishhourbe.redis.template;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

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

    public void delete(String key) {
        stringRedisTemplate.delete(key);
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
}
