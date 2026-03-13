package com.star.wishhourbe.mail.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.mail")
public record SmtpMailProperties(
        String from,
        String fromName
) {
}
