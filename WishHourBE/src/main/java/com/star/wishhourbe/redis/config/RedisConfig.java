package com.star.wishhourbe.redis.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(VerificationCodeRedisProperties.class)
public class RedisConfig {
}
