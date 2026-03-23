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
    // 2026-03-23 기준:
    // 타겟 집계는 현재 남길 범위가 아니지만, 기존 projection 적재 코드 구분을 위해
    // repository와 로직을 삭제하지 않고 주석으로 보류 상태를 명시한다.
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
                .eventId(wish.getEvent_id())
                .bucketHour(bucketHour)
                .counted(true)
                .countedAt(countedAt)
                .countryId(countryId)
                .recipientType(recipientTypeValue)
                .recipientTargetId(wish.getRecipientTargetId())
                .recipientUserId(wish.getRecipientUserId())
                .categoryId(sourceCategoryId)
                .build());

        incrementHourly(wish.getEvent_id(), recipientTypeValue, bucketHour, ALL_COUNTRIES, ALL_CATEGORIES);
        incrementHourly(wish.getEvent_id(), recipientTypeValue, bucketHour, countryId, ALL_CATEGORIES);

        if (recipientType == RecipientType.TARGET) {
            incrementHourly(wish.getEvent_id(), recipientTypeValue, bucketHour, countryId, sourceCategoryId);
        }

        // 2026-03-23 기준 보류 로직:
        // 현재 문서 기준 핵심 집계는 source/hourly까지만 본다.
        // target 누적 집계는 범위에서 제외됐지만, 기존 구현 흔적과 비교를 위해
        // 로직은 삭제하지 않고 남겨 둔다.
        if (wish.getRecipientType() == RecipientType.TARGET && wish.getRecipientTargetId() != null) {
            incrementTargetStats(wish.getEvent_id(), wish.getRecipientTargetId());
        }

        // kjs: DB projection 적재가 끝나면 after-commit Redis 집계를 위한 이벤트를 발행한다.
        applicationEventPublisher.publishEvent(new WishActivatedRedisStatsEvent(wish.getEvent_id(), countryId, countedAt));
    }

    private void incrementHourly(Long eventId, String recipientType, Instant bucketHour, Long countryId, Long categoryId) {
        WishStatsHourlyId id = new WishStatsHourlyId(eventId, recipientType, bucketHour, countryId, categoryId);
        WishStatsHourly hourly = wishStatsHourlyRepository.findById(id)
                .orElseGet(() -> WishStatsHourly.builder()
                        .id(id)
                        .wishCount(0L)
                        .build());
        hourly.increment(1L);
        wishStatsHourlyRepository.save(hourly);
    }

    private void incrementTargetStats(Long eventId, Long targetId) {
        // 2026-03-23 기준 보류 메서드:
        // target 통계 재사용 여부가 확정되기 전까지는 삭제하지 않고 유지한다.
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
