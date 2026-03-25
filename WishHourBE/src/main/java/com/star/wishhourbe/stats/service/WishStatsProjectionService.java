package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.event.WishActivatedRedisStatsEvent;
import com.star.wishhourbe.stats.entity.WishLiveCounterKey;
import com.star.wishhourbe.stats.entity.WishStatsSource;
import com.star.wishhourbe.stats.repository.WishLiveCounterRepository;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsSourceRepository;
import com.star.wishhourbe.stats.repository.WishStatsTotalRepository;
import com.star.wishhourbe.stats.repository.WishTargetStatsRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class WishStatsProjectionService {

    private static final long ALL_COUNTRIES = 0L;
    private static final long ALL_CATEGORIES = 0L;

    private final WishStatsSourceRepository wishStatsSourceRepository;
    private final WishLiveCounterRepository wishLiveCounterRepository;
    private final WishStatsHourlyRepository wishStatsHourlyRepository;
    private final WishStatsTotalRepository wishStatsTotalRepository;
    private final WishTargetStatsRepository wishTargetStatsRepository;
    private final ApplicationEventPublisher applicationEventPublisher;

    public void recordWishActivated(Wish wish, Long categoryId) {
        if (wish.getStatus() != WishStatus.ACTIVE) {
            return;
        }

        if (wishStatsSourceRepository.existsById(wish.getId())) {
            return;
        }

        Instant countedAt = wish.getCreatedAt() != null ? wish.getCreatedAt() : Instant.now();
        Instant bucketHour = countedAt.truncatedTo(ChronoUnit.HOURS);
        Long countryId = requireCountryId(wish);
        RecipientType recipientType = wish.getRecipientType();
        String recipientTypeValue = recipientType.name();
        Long sourceCategoryId = resolveSourceCategoryId(recipientType, categoryId);

        wishStatsSourceRepository.save(WishStatsSource.builder()
                .wishId(wish.getId())
                .eventId(wish.getEventId())
                .bucketHour(bucketHour)
                .counted(true)
                .countedAt(countedAt)
                .countryId(countryId)
                .recipientType(recipientTypeValue)
                .recipientTargetId(wish.getRecipientTargetId())
                .recipientUserId(wish.getRecipientUserId())
                .categoryId(sourceCategoryId)
                .build());

        incrementLiveCounter(wish.getEventId(), recipientType);
        incrementHourly(wish.getEventId(), recipientTypeValue, bucketHour, ALL_COUNTRIES, ALL_CATEGORIES);
        incrementHourly(wish.getEventId(), recipientTypeValue, bucketHour, countryId, ALL_CATEGORIES);
        incrementTotal(wish.getEventId(), recipientTypeValue, ALL_COUNTRIES, ALL_CATEGORIES);
        incrementTotal(wish.getEventId(), recipientTypeValue, countryId, ALL_CATEGORIES);

        if (recipientType == RecipientType.TARGET) {
            incrementHourly(wish.getEventId(), recipientTypeValue, bucketHour, countryId, sourceCategoryId);
            incrementTotal(wish.getEventId(), recipientTypeValue, countryId, sourceCategoryId);
        }

        // target 집계는 현재 핵심 범위는 아니지만, 기존 구조를 깨지 않도록 로직은 유지한다.
        if (recipientType == RecipientType.TARGET && wish.getRecipientTargetId() != null) {
            incrementTargetStats(wish.getEventId(), wish.getRecipientTargetId());
        }

        // kjs: DB projection 적재가 끝나면 after-commit Redis 집계를 위한 이벤트를 발행한다.
        applicationEventPublisher.publishEvent(new WishActivatedRedisStatsEvent(wish.getEventId(), countryId, countedAt));
    }

    private void incrementHourly(
            Long eventId,
            String recipientType,
            Instant bucketHour,
            Long countryId,
            Long categoryId
    ) {
        wishStatsHourlyRepository.upsertIncrement(
                eventId,
                recipientType,
                bucketHour,
                countryId,
                categoryId,
                1L
        );
    }

    private void incrementTargetStats(Long eventId, Long targetId) {
        wishTargetStatsRepository.upsertIncrement(eventId, targetId, 1L);
    }

    private void incrementTotal(
            Long eventId,
            String recipientType,
            Long countryId,
            Long categoryId
    ) {
        wishStatsTotalRepository.upsertIncrement(
                eventId,
                recipientType,
                countryId,
                categoryId,
                1L
        );
    }

    private void incrementLiveCounter(Long eventId, RecipientType recipientType) {
        // Legacy key names are kept for now, but the values now mean source(counted=true)-based live totals.
        wishLiveCounterRepository.upsertIncrement(eventId, WishLiveCounterKey.RAW_TOTAL.name(), 1L);
        wishLiveCounterRepository.upsertIncrement(
                eventId,
                recipientType == RecipientType.USER
                        ? WishLiveCounterKey.RAW_USER_TOTAL.name()
                        : WishLiveCounterKey.RAW_TARGET_TOTAL.name(),
                1L
        );
    }

    private Long requireCountryId(Wish wish) {
        if (wish.getCountryId() == null) {
            throw new IllegalStateException("wish.countryId must exist before stats projection");
        }
        return wish.getCountryId();
    }

    private Long resolveSourceCategoryId(RecipientType recipientType, Long categoryId) {
        if (recipientType == RecipientType.USER) {
            return null;
        }

        if (categoryId == null) {
            throw new IllegalStateException("TARGET wish requires categoryId for stats projection");
        }

        return categoryId;
    }
}
