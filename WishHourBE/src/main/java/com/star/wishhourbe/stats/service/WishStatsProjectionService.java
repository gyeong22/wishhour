package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.event.WishActivatedRedisStatsEvent;
import com.star.wishhourbe.stats.entity.WishStatsHourly;
import com.star.wishhourbe.stats.entity.WishStatsHourlyId;
import com.star.wishhourbe.stats.entity.WishStatsSource;
import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.entity.WishTargetStatsId;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsSourceRepository;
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
    private final WishStatsHourlyRepository wishStatsHourlyRepository;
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
        Long normalizedCategoryId = normalizeCategoryId(wish.getRecipientType(), categoryId);

        wishStatsSourceRepository.save(WishStatsSource.builder()
                .wishId(wish.getId())
                .eventId(wish.getEvent_id())
                .bucketHour(bucketHour)
                .counted(true)
                .countedAt(countedAt)
                .countryId(countryId)
                .recipientType(wish.getRecipientType().name())
                .recipientTargetId(wish.getRecipientTargetId())
                .recipientUserId(wish.getRecipientUserId())
                .categoryId(normalizedCategoryId)
                .build());

        incrementHourly(wish.getEvent_id(), bucketHour, ALL_COUNTRIES, ALL_CATEGORIES);
        incrementHourly(wish.getEvent_id(), bucketHour, countryId, ALL_CATEGORIES);

        if (normalizedCategoryId != null) {
            incrementHourly(wish.getEvent_id(), bucketHour, countryId, normalizedCategoryId);
        }

        if (wish.getRecipientType() == RecipientType.TARGET && wish.getRecipientTargetId() != null) {
            incrementTargetStats(wish.getEvent_id(), wish.getRecipientTargetId());
        }

        // kjs: DB projection 적재가 끝나면 after-commit Redis 집계를 위한 이벤트를 발행한다.
        applicationEventPublisher.publishEvent(new WishActivatedRedisStatsEvent(countryId, countedAt));
    }

    private void incrementHourly(Long eventId, Instant bucketHour, Long countryId, Long categoryId) {
        WishStatsHourlyId id = new WishStatsHourlyId(eventId, bucketHour, countryId, categoryId);
        WishStatsHourly hourly = wishStatsHourlyRepository.findById(id)
                .orElseGet(() -> WishStatsHourly.builder()
                        .id(id)
                        .wishCount(0L)
                        .build());
        hourly.increment(1L);
        wishStatsHourlyRepository.save(hourly);
    }

    private void incrementTargetStats(Long eventId, Long targetId) {
        WishTargetStatsId id = new WishTargetStatsId(eventId, targetId);
        WishTargetStats targetStats = wishTargetStatsRepository.findById(id)
                .orElseGet(() -> WishTargetStats.builder()
                        .id(id)
                        .wishCount(0L)
                        .build());
        targetStats.increment(1L);
        wishTargetStatsRepository.save(targetStats);
    }

    private Long requireCountryId(Wish wish) {
        if (wish.getCountryId() == null) {
            throw new IllegalStateException("wish.countryId must exist before stats projection");
        }
        return wish.getCountryId();
    }

    private Long normalizeCategoryId(RecipientType recipientType, Long categoryId) {
        if (recipientType != RecipientType.TARGET) {
            return null;
        }
        return categoryId;
    }
}
