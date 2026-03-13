package com.star.wishhourbe.redis.verificationcode;

import com.star.wishhourbe.redis.config.VerificationCodeRedisProperties;
import com.star.wishhourbe.redis.template.RedisValueTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Locale;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RedisVerificationCodeStore {

    private final RedisValueTemplate redisValueTemplate;
    private final VerificationCodeRedisProperties properties;

    public void save(String purpose, String email, String code, Duration ttl) {
        Duration effectiveTtl = resolveTtl(ttl);
        redisValueTemplate.set(buildKey(purpose, email), code, effectiveTtl);
    }

    public Optional<String> findCode(String purpose, String email) {
        return redisValueTemplate.get(buildKey(purpose, email));
    }

    public void delete(String purpose, String email) {
        redisValueTemplate.delete(buildKey(purpose, email));
    }

    public boolean tryAcquireSendCooldown(String purpose, String email) {
        Duration cooldown = Duration.ofSeconds(properties.resendCooldownSeconds());
        return redisValueTemplate.setIfAbsent(buildCooldownKey(purpose, email), "1", cooldown);
    }

    public void clearSendCooldown(String purpose, String email) {
        redisValueTemplate.delete(buildCooldownKey(purpose, email));
    }

    private Duration resolveTtl(Duration ttl) {
        if (ttl != null && !ttl.isNegative() && !ttl.isZero()) {
            return ttl;
        }
        return Duration.ofSeconds(properties.ttlSeconds());
    }

    private String buildKey(String purpose, String email) {
        String normalizedPurpose = purpose == null ? "unknown" : purpose.trim().toLowerCase(Locale.ROOT);
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return properties.keyPrefix() + ":" + normalizedPurpose + ":" + normalizedEmail;
    }

    private String buildCooldownKey(String purpose, String email) {
        String normalizedPurpose = purpose == null ? "unknown" : purpose.trim().toLowerCase(Locale.ROOT);
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return properties.keyPrefix() + ":cooldown:" + normalizedPurpose + ":" + normalizedEmail;
    }
}
