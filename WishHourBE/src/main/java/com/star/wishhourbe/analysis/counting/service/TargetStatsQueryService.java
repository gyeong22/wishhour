package com.star.wishhourbe.analysis.counting.service;

import com.star.wishhourbe.analysis.counting.dto.TargetStatsItemResponse;
import com.star.wishhourbe.analysis.counting.entity.TargetStats;
import com.star.wishhourbe.analysis.counting.repository.TargetStatsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TargetStatsQueryService {

    private final TargetStatsRepository targetStatsRepository;

    public List<TargetStatsItemResponse> getStats(String statsType, Long eventId, Integer limit) {
        int normalizedLimit = limit == null ? 10 : Math.max(1, Math.min(limit, 100));
        String normalizedStatsType = normalizeStatsType(statsType);

        List<TargetStats> rows = eventId == null
                ? targetStatsRepository.findByStatsTypeOrderByRankAscEntityValueAsc(
                normalizedStatsType,
                PageRequest.of(0, normalizedLimit)
        )
                : targetStatsRepository.findByStatsTypeAndEventIdOrderByRankAscEntityValueAsc(
                normalizedStatsType,
                eventId,
                PageRequest.of(0, normalizedLimit)
        );

        return rows.stream()
                .map(this::toResponse)
                .toList();
    }

    private String normalizeStatsType(String statsType) {
        if (statsType == null || statsType.isBlank()) {
            throw new IllegalArgumentException("stats_type is required");
        }
        return statsType.trim().toUpperCase();
    }

    private TargetStatsItemResponse toResponse(TargetStats row) {
        return new TargetStatsItemResponse(
                row.getStatsType(),
                row.getEntityValue(),
                row.getCount() == null ? 0L : row.getCount(),
                row.getRank() == null ? 0 : row.getRank(),
                row.getEventId()
        );
    }
}

