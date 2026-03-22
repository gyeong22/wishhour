package com.star.wishhourbe.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class ModerationConfig {

    @Bean(name = "moderationRestTemplate")
    public RestTemplate moderationRestTemplate() {
        return new RestTemplate();
    }
}
