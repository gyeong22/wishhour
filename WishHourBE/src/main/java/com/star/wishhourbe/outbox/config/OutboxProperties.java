package com.star.wishhourbe.outbox.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.outbox")
public class OutboxProperties {

    // Legacy key for wish-raw-created topic; kept for compatibility.
    private String topic = "wish.raw.created.v1";
    private String wishCreatedTopic = "wish.created.v1";
    private String wishKeywordsExtractedTopic = "wish.keywords.extracted.v1";
    private int batchSize = 100;
    private long publishTimeoutMs = 3000;
}
