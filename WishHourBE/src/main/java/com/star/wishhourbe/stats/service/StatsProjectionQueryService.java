package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsTotalRepository;
import com.star.wishhourbe.stats.repository.WishTargetStatsRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatsProjectionQueryService {

    private static final long ALL_COUNTRIES = 0L;
    private static final long ALL_CATEGORIES = 0L;

    private final WishStatsHourlyRepository wishStatsHourlyRepository;
    private final WishStatsTotalRepository wishStatsTotalRepository;
    // 카테고리 선택 시 타겟 순위 조회 read model.
    // categoryId 미선택 호출도 기존 호환을 위해 함께 지원한다.
    private final WishTargetStatsRepository wishTargetStatsRepository;

    public List<StatsHourlyPointResponse> getHourlyTrend(
            Long eventId,
            RecipientType recipientType,
            Long countryId,
            Long categoryId,
            int hours
    ) {
        int normalizedHours = Math.max(1, Math.min(hours, 24 * 30));
        long normalizedCountryId = countryId == null ? ALL_COUNTRIES : countryId;
        long normalizedCategoryId = categoryId == null ? ALL_CATEGORIES : categoryId;

        Instant to = Instant.now().truncatedTo(ChronoUnit.HOURS);
        Instant from = to.minus(normalizedHours - 1L, ChronoUnit.HOURS);

        List<StatsHourlyPointResponse> rows = wishStatsHourlyRepository.findHourlyTrend(
                eventId,
                recipientType == null ? null : recipientType.name(),
                normalizedCountryId,
                normalizedCategoryId,
                from,
                to
        );

        Map<Instant, Long> countByBucket = rows.stream()
                .collect(Collectors.toMap(
                        StatsHourlyPointResponse::getBucketHour,
                        StatsHourlyPointResponse::getWishCount
                ));

        List<StatsHourlyPointResponse> result = new ArrayList<>(normalizedHours);
        for (int i = 0; i < normalizedHours; i++) {
            Instant bucket = from.plus(i, ChronoUnit.HOURS);
            result.add(new StatsHourlyPointResponse(bucket, countByBucket.getOrDefault(bucket, 0L)));
        }
        return result;
    }

    public List<StatsAxisCountResponse> getCountryCounts(
            Long eventId,
            RecipientType recipientType,
            Long categoryId,
            Integer size
    ) {
        long normalizedCategoryId = categoryId == null ? ALL_CATEGORIES : categoryId;
        int normalizedSize = normalizeCountryLimit(categoryId, size);

        return wishStatsTotalRepository.findCountryCounts(
                eventId,
                recipientType == null ? null : recipientType.name(),
                normalizedCategoryId,
                PageRequest.of(0, normalizedSize)
        );
    }

    public List<StatsAxisCountResponse> getCategoryCounts(Long eventId, Long countryId, RecipientType recipientType) {
        return wishStatsHourlyRepository.findCategoryCounts(eventId, countryId, recipientType == null ? null : recipientType.name());
    }

    public List<StatsTargetCountResponse> getTargetCounts(Long eventId, int size) {
        return getTargetCounts(eventId, null, size);
    }

    public List<StatsTargetCountResponse> getTargetCounts(Long eventId, Long categoryId, int size) {
        int normalizedSize = Math.max(1, Math.min(size, 100));
        List<WishTargetStats> rows = categoryId == null
                ? wishTargetStatsRepository.findTopByEventId(eventId, PageRequest.of(0, normalizedSize))
                : wishTargetStatsRepository.findTopByEventIdAndCategoryId(
                        eventId,
                        categoryId,
                        PageRequest.of(0, normalizedSize)
                );
        return rows.stream()
                .map(toTargetCountResponse())
                .toList();
    }

    private Function<WishTargetStats, StatsTargetCountResponse> toTargetCountResponse() {
        return row -> new StatsTargetCountResponse(row.getId().getTargetId(), row.getWishCount());
    }

    private int normalizeCountryLimit(Long categoryId, Integer size) {
        if (size != null) {
            return Math.max(1, Math.min(size, 100));
        }

        return categoryId == null ? 5 : 10;
    }
}
