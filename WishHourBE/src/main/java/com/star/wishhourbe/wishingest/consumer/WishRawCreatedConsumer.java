package com.star.wishhourbe.wishingest.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.outbox.dto.WishRawCreatedEvent;
import com.star.wishhourbe.wishingest.service.WishRawProcessorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WishRawCreatedConsumer {

    private final ObjectMapper objectMapper;
    private final WishRawProcessorService wishRawProcessorService;

    @KafkaListener(
            topics = "${app.outbox.topic:wish.raw.created.v1}",
            groupId = "${app.wishingest.consumer-group:wish-ingest-worker}",
            concurrency = "${app.kafka.listener.wish-raw.concurrency:1}"
    )
    public void consume(String payload, Acknowledgment acknowledgment) throws Exception {
        try {
            WishRawCreatedEvent event = objectMapper.readValue(payload, WishRawCreatedEvent.class);
            wishRawProcessorService.process(event.wishRawId());
            acknowledgment.acknowledge();
            log.debug("Wish raw processed. wishRawId={}", event.wishRawId());
        } catch (CustomException e) {
            log.error("Wish raw processing failed with business error. payload={}", payload, e);
            throw e;
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            log.error("Wish raw payload parse failed. payload={}", payload, e);
            throw e;
        } catch (IllegalArgumentException e) {
            log.error("Wish raw payload invalid. payload={}", payload, e);
            throw e;
        }
    }
}
