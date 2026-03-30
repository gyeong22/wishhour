package com.star.wishhourbe.outbox.publisher;

import com.star.wishhourbe.outbox.config.OutboxProperties;
import com.star.wishhourbe.outbox.entity.OutboxEvent;
import com.star.wishhourbe.outbox.entity.OutboxEventStatus;
import com.star.wishhourbe.outbox.repository.OutboxEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class OutboxPublisher {

    private static final String WISH_RAW_CREATED = "WISH_RAW_CREATED";
    private static final String WISH_CREATED = "WISH_CREATED";
    private static final String WISH_KEYWORDS_EXTRACTED = "WISH_KEYWORDS_EXTRACTED";

    private final OutboxEventRepository outboxEventRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final OutboxProperties outboxProperties;

    @Scheduled(fixedDelayString = "${app.outbox.publish-interval-ms:2000}")
    @Transactional
    public void publishPendingEvents() {
        Instant now = Instant.now();
        List<OutboxEvent> pending = outboxEventRepository
                .findPendingForPublishWithLock(now, outboxProperties.getBatchSize());

        for (OutboxEvent event : pending) {
            publishOne(event);
        }
    }

    private void publishOne(OutboxEvent event) {
        try {
            String topic = resolveTopic(event);

            kafkaTemplate.send(topic, String.valueOf(event.getAggregateId()), event.getPayload())
                    .get(outboxProperties.getPublishTimeoutMs(), TimeUnit.MILLISECONDS);
            event.markSent(Instant.now());
        } catch (Exception e) {
            int nextAttempt = event.getAttempts() + 1;
            long delaySeconds = Math.min(300L, 1L << Math.min(nextAttempt, 8));
            event.markFailed(Instant.now().plusSeconds(delaySeconds), e.getMessage());
            event.retry(event.getNextRetryAt());
            log.warn("Outbox publish failed. outboxId={}, attempts={}, error={}",
                    event.getId(), event.getAttempts(), e.getMessage());
        }
    }

    private String resolveTopic(OutboxEvent event) {
        if (WISH_CREATED.equals(event.getEventType())) {
            return outboxProperties.getWishCreatedTopic();
        }
        if (WISH_RAW_CREATED.equals(event.getEventType())) {
            return outboxProperties.getTopic();
        }
        if (WISH_KEYWORDS_EXTRACTED.equals(event.getEventType())) {
            return outboxProperties.getWishKeywordsExtractedTopic();
        }
        return outboxProperties.getTopic();
    }
}
