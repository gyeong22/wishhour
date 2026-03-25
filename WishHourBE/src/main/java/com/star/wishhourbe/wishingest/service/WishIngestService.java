package com.star.wishhourbe.wishingest.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.outbox.dto.WishRawCreatedEvent;
import com.star.wishhourbe.outbox.entity.OutboxEvent;
import com.star.wishhourbe.outbox.entity.OutboxEventStatus;
import com.star.wishhourbe.outbox.repository.OutboxEventRepository;
import com.star.wishhourbe.target.repository.TargetRepository;
import com.star.wishhourbe.target.service.TargetService;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import com.star.wishhourbe.wish.dto.WishCreateByLinkRequest;
import com.star.wishhourbe.wish.dto.WishCreateRequest;
import com.star.wishhourbe.wish.service.WishService;
import com.star.wishhourbe.wishingest.dto.WishIngestRequest;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wishraw.entity.WishRaw;
import com.star.wishhourbe.wishraw.entity.WishRawStatus;
import com.star.wishhourbe.wishraw.repository.WishRawRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class WishIngestService {

    private final TargetService targetService;
    private final WishRawRepository wishRawRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final ObjectMapper objectMapper;
    private final WishService wishService;
    private final UserRepository userRepository;

    @Transactional
    public Long ingest(String idempotencyKey, WishIngestRequest request, Long writerId) {
        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            log.info("-------------------------------------멱등키 문제");
            throw new CustomException(ErrorCode.INVALID_INPUT);
        }
        RecipientType recipientType = validateAndResolveRecipientType(request);

        String normalizedKey = idempotencyKey.trim();
        return wishRawRepository.findByIdempotencyKey(normalizedKey)
                .map(WishRaw::getId)
                .orElseGet(() -> createNewIngest(normalizedKey, request, recipientType, writerId));
    }

    private Long createNewIngest(String idempotencyKey, WishIngestRequest request, RecipientType recipientType, Long writerId) {
        Long wishId;

        if(recipientType==RecipientType.TARGET) {   // 1. 사물 대상
            WishCreateRequest req = WishCreateRequest.builder()
                    .content(request.getContent())
                    .nickname(request.getNickname())
                    .recipientTarget(request.getRecipientTarget())
                    .eventId(request.getEventId())
                    .categoryId(request.getCategoryId())
                    .build();
            wishId = wishService.createWish(req, writerId);
        } else { // 2. 사람 대상
            // TODO login User로 조회해서 익명소원수신여부 확인

            WishCreateByLinkRequest req = WishCreateByLinkRequest.builder()
                    .content(request.getContent())
                    .nickname(request.getNickname())
                    .build();
            wishId = wishService.createWishByLink(request.getShareToken(), req, writerId);
        }

        return wishId;
    }

//    private Long createNewIngest(String idempotencyKey, WishIngestRequest request, RecipientType recipientType, Long writerId) {
//        try {
//            if(recipientType==RecipientType.TARGET) {
//                // categoryID 확인
//                if(request.getCategoryId() == null) {
//                    log.info("-------------------------------------카테고리ID문제");
//                    throw new CustomException(ErrorCode.INVALID_INPUT);
//                }
//            }
//
//            WishRaw wishRaw = WishRaw.builder()
//                    .idempotencyKey(idempotencyKey)
//                    .nickname(request.getNickname().trim())
//                    .content(request.getContent().trim())
//                    .eventId(request.getEventId())
//                    .recipientType(recipientType)
//                    .recipientTarget(request.getRecipientTarget()) // 타겟: 타겟 id, 카테고리 id
//                    .categoryId(request.getCategoryId())
//                    .shareToken(request.getShareToken() == null ? null : request.getShareToken().trim()) // User: sharetoken
//                    .status(WishRawStatus.RECEIVED)
//                    .writerUserId(writerId) // TODO 작성자(로그인 유저 id)
//                    .build();
//            WishRaw savedWishRaw = wishRawRepository.save(wishRaw);
//
//            String payload = serializePayload(savedWishRaw.getId());
//            OutboxEvent outboxEvent = OutboxEvent.builder()
//                    .aggregateType("WISH_RAW")
//                    .aggregateId(savedWishRaw.getId())
//                    .eventType("WISH_RAW_CREATED")
//                    .payload(payload)
//                    .status(OutboxEventStatus.PENDING)
//                    .attempts(0)
//                    .nextRetryAt(Instant.now())
//                    .build();
//            outboxEventRepository.save(outboxEvent);
//
//            return savedWishRaw.getId();
//        } catch (DataIntegrityViolationException e) {
//            return wishRawRepository.findByIdempotencyKey(idempotencyKey)
//                    .map(WishRaw::getId)
//                    .orElseThrow(() -> e);
//        }
//    }

    private String serializePayload(Long wishRawId) {
        try {
            return objectMapper.writeValueAsString(new WishRawCreatedEvent(wishRawId));
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private RecipientType validateAndResolveRecipientType(WishIngestRequest request) {
        RecipientType recipientType = request.getRecipientType();
        if (recipientType == null) {
            recipientType = RecipientType.TARGET;
        }

        if (recipientType == RecipientType.TARGET) {
            if (request.getRecipientTarget() == null) {
                log.info("-------------------------------------타겟타겟");
                throw new CustomException(ErrorCode.INVALID_INPUT);
            }
            if (request.getShareToken() != null && !request.getShareToken().isBlank()) {
                log.info("-------------------------------------타겟유저");
                throw new CustomException(ErrorCode.INVALID_INPUT);
            }
            return recipientType;
        }

        if (recipientType == RecipientType.USER) {
            if (request.getShareToken() == null || request.getShareToken().isBlank()) {
                log.info("-------------------------------------유저유저");
                throw new CustomException(ErrorCode.INVALID_INPUT);
            }
            if (request.getRecipientTarget() != null) {
                log.info("-------------------------------------유저타겟");
                throw new CustomException(ErrorCode.INVALID_INPUT);
            }
            return recipientType;
        }

        throw new CustomException(ErrorCode.INVALID_INPUT);
    }
}
