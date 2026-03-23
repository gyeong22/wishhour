package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.entity.WishStatsHourly;
import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishTargetStatsRepository;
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
    private final WishTargetStatsRepository wishTargetStatsRepository;

    public List<StatsHourlyPointResponse> getHourlyTrend(Long eventId, Long countryId, Long categoryId, int hours) {
        int normalizedHours = Math.max(1, Math.min(hours, 24 * 30));
        long normalizedCountryId = countryId == null ? ALL_COUNTRIES : countryId;
        long normalizedCategoryId = categoryId == null ? ALL_CATEGORIES : categoryId;

        Instant to = Instant.now().truncatedTo(ChronoUnit.HOURS);
        Instant from = to.minus(normalizedHours - 1L, ChronoUnit.HOURS);

        List<WishStatsHourly> rows = wishStatsHourlyRepository.findHourlyTrend(
                eventId,
                normalizedCountryId,
                normalizedCategoryId,
                from,
                to
        );

        Map<Instant, Long> countByBucket = rows.stream()
                .collect(Collectors.toMap(
                        row -> row.getId().getBucketHour(),
                        WishStatsHourly::getWishCount
                ));

        List<StatsHourlyPointResponse> result = new ArrayList<>(normalizedHours);
        for (int i = 0; i < normalizedHours; i++) {
            Instant bucket = from.plus(i, ChronoUnit.HOURS);
            result.add(new StatsHourlyPointResponse(bucket, countByBucket.getOrDefault(bucket, 0L)));
        }
        return result;
    }

    public List<StatsAxisCountResponse> getCountryCounts(Long eventId) {
        return wishStatsHourlyRepository.findCountryCounts(eventId);
    }

    public List<StatsAxisCountResponse> getCategoryCounts(Long eventId, Long countryId) {
        return wishStatsHourlyRepository.findCategoryCounts(eventId, countryId);
    }

    public List<StatsTargetCountResponse> getTargetCounts(Long eventId, int size) {
        int normalizedSize = Math.max(1, Math.min(size, 100));
        List<WishTargetStats> rows = wishTargetStatsRepository.findTopByEventId(eventId, PageRequest.of(0, normalizedSize));
        return rows.stream()
                .map(toTargetCountResponse())
                .toList();
    }

    private Function<WishTargetStats, StatsTargetCountResponse> toTargetCountResponse() {
        return row -> new StatsTargetCountResponse(row.getId().getTargetId(), row.getWishCount());
    }
}
