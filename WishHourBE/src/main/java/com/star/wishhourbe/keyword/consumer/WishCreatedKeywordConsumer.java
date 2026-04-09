package com.star.wishhourbe.keyword.consumer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbe.keyword.dto.KeywordExtractionResult;
import com.star.wishhourbe.keyword.service.KeywordExtractionService;
import com.star.wishhourbe.keyword.service.KeywordService;
import com.star.wishhourbe.outbox.dto.WishCreatedEvent;
import com.star.wishhourbe.outbox.dto.WishKeywordsExtractedEvent;
import com.star.wishhourbe.outbox.entity.OutboxEvent;
import com.star.wishhourbe.outbox.entity.OutboxEventStatus;
import com.star.wishhourbe.outbox.repository.OutboxEventRepository;
import com.star.wishhourbe.wish.entity.WishKeyword;
import com.star.wishhourbe.wish.repository.WishKeywordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class WishCreatedKeywordConsumer {

    private final ObjectMapper objectMapper;
    private final KeywordExtractionService keywordExtractionService;
    private final KeywordService keywordService;
    private final WishKeywordRepository wishKeywordRepository;
    private final OutboxEventRepository outboxEventRepository;

    @KafkaListener(
            topics = "${app.outbox.wish-created-topic:wish.created.v1}",
            groupId = "${app.keyword.consumer-group:wish-keyword-worker}",
            concurrency = "${app.kafka.listener.wish-created.concurrency:1}"
    )
    @Transactional
    public void consume(String payload, Acknowledgment acknowledgment) throws Exception {
        try {
            WishCreatedEvent event = objectMapper.readValue(payload, WishCreatedEvent.class);
            List<Long> keywordIds = extractAndSave(event.wishId(), event.content());
            enqueueWishKeywordsExtractedEvent(event.wishId(), keywordIds);
            acknowledgment.acknowledge();
            log.debug("Wish keyword processed. wishId={}, keywordCount={}", event.wishId(), keywordIds.size());
        } catch (CustomException e) {
            log.error("Wish keyword processing failed with business error. payload={}", payload, e);
            throw e;
        } catch (JsonProcessingException e) {
            log.error("Wish keyword payload parse failed. payload={}", payload, e);
            throw e;
        } catch (IllegalArgumentException e) {
            log.error("Wish keyword payload invalid. payload={}", payload, e);
            throw e;
        }
    }

    private List<Long> extractAndSave(Long wishId, String content) {
//        KeywordExtractionResult extractionResult = keywordExtractionService.extract(new KeywordExtractionRequest(content));
//        List<Long> keywordIds = new ArrayList<>();

//        for (String keyword : extractionResult.keywords()) {
//            Long keywordId = keywordService.getOrCreateKeywordIdWithoutEmbedding(keyword);
//            if (!wishKeywordRepository.existsByWishIdAndKeywordId(wishId, keywordId)) {
//                wishKeywordRepository.save(new WishKeyword(wishId, keywordId));
//            }
//            keywordIds.add(keywordId);
//        }

        List<String> mockKeywords = List.of("123123", "ss");
        List<Long> keywordIds = new ArrayList<>();

        for (String keyword : mockKeywords) {
            Long keywordId = keywordService.getOrCreateKeywordIdWithoutEmbedding(keyword);
            if (!wishKeywordRepository.existsByWishIdAndKeywordId(wishId, keywordId)) {
                wishKeywordRepository.save(new WishKeyword(wishId, keywordId));
            }
            keywordIds.add(keywordId);
        }

        return keywordIds;
    }

    private void enqueueWishKeywordsExtractedEvent(Long wishId, List<Long> keywordIds) {
        OutboxEvent outboxEvent = OutboxEvent.builder()
                .aggregateType("WISH")
                .aggregateId(wishId)
                .eventType("WISH_KEYWORDS_EXTRACTED")
                .payload(serializePayload(wishId, keywordIds))
                .status(OutboxEventStatus.PENDING)
                .attempts(0)
                .nextRetryAt(Instant.now())
                .build();
        outboxEventRepository.save(outboxEvent);
    }

    private String serializePayload(Long wishId, List<Long> keywordIds) {
        try {
            return objectMapper.writeValueAsString(new WishKeywordsExtractedEvent(wishId, keywordIds));
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }
}
