package com.star.wishhourbe.keyword.consumer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.outbox.dto.WishKeywordsExtractedEvent;
import com.star.wishhourbe.keyword.service.KeywordService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class WishKeywordsExtractedEmbeddingConsumer {

    private final ObjectMapper objectMapper;
    private final KeywordService keywordService;

    @KafkaListener(
            topics = "${app.outbox.wish-keywords-extracted-topic:wish.keywords.extracted.v1}",
            groupId = "${app.embedding.consumer-group:wish-embedding-worker}",
            concurrency = "${app.kafka.listener.wish-embedding.concurrency:1}"
    )
    @Transactional
    public void consume(String payload, Acknowledgment acknowledgment) throws Exception {
        try {
            WishKeywordsExtractedEvent event = objectMapper.readValue(payload, WishKeywordsExtractedEvent.class);

            if (event.keywordIds() != null) {
                for (Long keywordId : event.keywordIds()) {
                    keywordService.createEmbeddingIfAbsent(keywordId);
                }
            }

            acknowledgment.acknowledge();
            int keywordCount = event.keywordIds() == null ? 0 : event.keywordIds().size();
            log.debug("Wish embedding processed. wishId={}, keywordCount={}", event.wishId(), keywordCount);
        } catch (CustomException e) {
            log.error("Wish embedding processing failed with business error. payload={}", payload, e);
            throw e;
        } catch (JsonProcessingException e) {
            log.error("Wish embedding payload parse failed. payload={}", payload, e);
            throw e;
        } catch (IllegalArgumentException e) {
            log.error("Wish embedding payload invalid. payload={}", payload, e);
            throw e;
        }
    }
}
