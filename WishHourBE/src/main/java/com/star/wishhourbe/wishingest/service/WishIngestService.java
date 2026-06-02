package com.star.wishhourbe.wishingest.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.redis.service.RedisService;
import com.star.wishhourbe.wish.dto.WishCreateByLinkRequest;
import com.star.wishhourbe.wish.dto.WishCreateRequest;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.service.WishService;
import com.star.wishhourbe.wishingest.dto.WishIngestRequest;
import com.star.wishhourbe.wishraw.entity.WishRaw;
import com.star.wishhourbe.wishraw.entity.WishRawStatus;
import com.star.wishhourbe.wishraw.repository.WishRawRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Slf4j
public class WishIngestService {

    private final WishRawRepository wishRawRepository;
    private final WishService wishService;
    private final RedisService redisService;
    private final PlatformTransactionManager transactionManager;

    public Long ingest(String idempotencyKey, WishIngestRequest request, Long writerId, String clientIp) {
        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            log.info("-------------------------------------멱등키 문제");
            throw new CustomException(ErrorCode.INVALID_INPUT);
        }

        // 중복 확인: 동일 내용을 30초 내 재제출 방지 (로그인: userId 기준, 비로그인: IP 기준)
        RecipientType recipientType = validateAndResolveRecipientType(request);

        String normalizedKey = idempotencyKey.trim();
        return wishRawRepository.findByIdempotencyKey(normalizedKey)
                .map(this::resolveExistingWishId)
                .orElseGet(() -> createNewIngest(normalizedKey, request, recipientType, writerId, clientIp));
    }

    private Long createNewIngest(String idempotencyKey, WishIngestRequest request, RecipientType recipientType, Long writerId, String clientIp) {
        try {
            return inNewTransaction(() -> createNewIngestInTransaction(idempotencyKey, request, recipientType, writerId, clientIp));
        } catch (DataIntegrityViolationException e) {
            return inNewTransaction(() -> wishRawRepository.findByIdempotencyKey(idempotencyKey)
                    .map(this::resolveExistingWishId)
                    .orElseThrow(() -> e));
        }
    }

    private Long createNewIngestInTransaction(String idempotencyKey, WishIngestRequest request, RecipientType recipientType, Long writerId, String clientIp) {
        WishRaw savedWishRaw = wishRawRepository.saveAndFlush(WishRaw.builder()
                .idempotencyKey(idempotencyKey)
                .nickname(request.getNickname().trim())
                .content(request.getContent().trim())
                .recipientTarget(request.getRecipientTarget())
                .recipientType(recipientType)
                .shareToken(request.getShareToken() == null ? null : request.getShareToken().trim())
                .eventId(request.getEventId())
                .status(WishRawStatus.RECEIVED)
                .writerUserId(writerId)
                .categoryId(request.getCategoryId())
                .build());

        String dupKey = writerId != null
                ? "wish:dup:user:" + writerId + ":" + request.getContent().hashCode()
                : "wish:dup:ip:" + clientIp + ":" + request.getContent().hashCode();
        if (!redisService.saveIfAbsent(dupKey, "1", Duration.ofSeconds(30))) {
            throw new CustomException(ErrorCode.WISH_DUPLICATE);
        }

        Long wishId = createWish(request, recipientType, writerId);
        savedWishRaw.markProcessed(wishId);
        return wishId;
    }

    private <T> T inNewTransaction(Supplier<T> action) {
        TransactionTemplate transactionTemplate = new TransactionTemplate(transactionManager);
        transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        return transactionTemplate.execute(status -> action.get());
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
            if (request.getCategoryId() == null) {
                log.info("-------------------------------------카테고리ID문제");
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

    private Long createWish(WishIngestRequest request, RecipientType recipientType, Long writerId) {
        if (recipientType == RecipientType.TARGET) {
            WishCreateRequest req = WishCreateRequest.builder()
                    .content(request.getContent())
                    .nickname(request.getNickname())
                    .recipientTarget(request.getRecipientTarget())
                    .eventId(request.getEventId())
                    .categoryId(request.getCategoryId())
                    .build();
            return wishService.createWish(req, writerId);
        }

        WishCreateByLinkRequest req = WishCreateByLinkRequest.builder()
                .content(request.getContent())
                .nickname(request.getNickname())
                .build();
        return wishService.createWishByLink(request.getShareToken(), req, writerId);
    }

    private Long resolveExistingWishId(WishRaw wishRaw) {
        return wishRaw.getProcessedWishId() != null ? wishRaw.getProcessedWishId() : wishRaw.getId();
    }
}
