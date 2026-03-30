package com.star.wishhourbe.analysis.counting.service;

import com.star.wishhourbe.analysis.counting.dto.UserStatsItemResponse;
import com.star.wishhourbe.analysis.counting.entity.UserStats;
import com.star.wishhourbe.analysis.counting.repository.UserStatsRepository;
import com.star.wishhourbe.analysis.grouping.entity.KeywordGroup;
import com.star.wishhourbe.analysis.grouping.repository.KeywordGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserStatsQueryService {

    private final UserStatsRepository userStatsRepository;
    private final KeywordGroupRepository keywordGroupRepository;

    public List<UserStatsItemResponse> getUserStats(Long userId, Long eventId, Integer limit) {
        int normalizedLimit = limit == null ? 10 : Math.max(1, Math.min(limit, 100));

        List<UserStats> rows = userStatsRepository.findByUserIdAndEventIdOrderByRankAscGroupIdAsc(
                userId,
                eventId,
                PageRequest.of(0, normalizedLimit)
        );

        Set<Long> groupIds = rows.stream()
                .map(UserStats::getGroupId)
                .collect(Collectors.toSet());

        Map<Long, String> groupNameMap = keywordGroupRepository.findAllById(groupIds)
                .stream()
                .collect(Collectors.toMap(KeywordGroup::getId, KeywordGroup::getRepresentationName));

        return rows.stream()
                .map(row -> toResponse(row, groupNameMap))
                .toList();
    }

    private UserStatsItemResponse toResponse(UserStats row, Map<Long, String> groupNameMap) {
        return new UserStatsItemResponse(
                row.getGroupId(),
                groupNameMap.getOrDefault(row.getGroupId(), "키워드 " + row.getGroupId()),
                row.getCount() == null ? 0L : row.getCount(),
                row.getRank() == null ? 0 : row.getRank(),
                row.getEventId()
        );
    }
}

