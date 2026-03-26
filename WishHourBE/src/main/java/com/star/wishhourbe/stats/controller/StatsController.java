package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.analysis.counting.dto.TargetStatsItemResponse;
import com.star.wishhourbe.analysis.counting.service.TargetStatsQueryService;
import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.stats.dto.StatsOverviewResponse;
import com.star.wishhourbe.stats.dto.StatsTimelineResponse;
import com.star.wishhourbe.stats.service.StatsQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Public stats API.
 */
@RestController
@RequestMapping("/api/v1/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsQueryService queryService;
    private final TargetStatsQueryService targetStatsQueryService;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<StatsOverviewResponse>> overview(@RequestParam Long eventId) {
        StatsOverviewResponse response = queryService.getOverview(eventId);
        return ResponseEntity.ok(ApiResponse.success("stats overview success", response));
    }

    @GetMapping("/timeline")
    public ResponseEntity<ApiResponse<StatsTimelineResponse>> timeline(
            @RequestParam Long eventId,
            @RequestParam(defaultValue = "24") int size
    ) {
        StatsTimelineResponse response = new StatsTimelineResponse(
                eventId,
                queryService.getTimeline(eventId, clamp(size, 1, 24 * 14))
        );
        return ResponseEntity.ok(ApiResponse.success("stats timeline success", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TargetStatsItemResponse>>> stats(
            @RequestParam(name = "stats_type") String statsType,
            @RequestParam(required = false) Long eventId,
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        List<TargetStatsItemResponse> response = targetStatsQueryService.getStats(statsType, eventId, limit);
        return ResponseEntity.ok(ApiResponse.success("stats list success", response));
    }

    private int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }
}
