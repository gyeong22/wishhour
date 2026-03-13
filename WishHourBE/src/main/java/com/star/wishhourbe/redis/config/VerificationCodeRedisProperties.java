package com.star.wishhourbe.redis.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.redis.verification-code")
public record VerificationCodeRedisProperties(
        String keyPrefix,
        long ttlSeconds,
        long resendCooldownSeconds
) {
}
