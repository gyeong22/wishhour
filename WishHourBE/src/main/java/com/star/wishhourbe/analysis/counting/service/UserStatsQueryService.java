package com.star.wishhourbe.analysis.counting.service;

import com.star.wishhourbe.analysis.counting.dto.UserStatsItemResponse;
import com.star.wishhourbe.analysis.counting.entity.UserStats;
import com.star.wishhourbe.analysis.counting.repository.UserStatsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserStatsQueryService {

    private final UserStatsRepository userStatsRepository;

    public List<UserStatsItemResponse> getUserStats(Long userId, Long eventId, Integer limit) {
        int normalizedLimit = limit == null ? 10 : Math.max(1, Math.min(limit, 100));

        List<UserStats> rows = userStatsRepository.findByUserIdAndEventIdOrderByRankAscGroupIdAsc(
                userId,
                eventId,
                PageRequest.of(0, normalizedLimit)
        );

        return rows.stream()
                .map(this::toResponse)
                .toList();
    }

    private UserStatsItemResponse toResponse(UserStats row) {
        return new UserStatsItemResponse(
                row.getGroupId(),
                row.getCount() == null ? 0L : row.getCount(),
                row.getRank() == null ? 0 : row.getRank(),
                row.getEventId()
        );
    }
}

