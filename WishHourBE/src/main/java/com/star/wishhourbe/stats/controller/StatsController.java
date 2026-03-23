package com.star.wishhourbe.stats.controller;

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

/**
 * Public realtime stats API (Redis read model).
 */
@RestController
@RequestMapping({"/api/v1/stats", "/api/stats"})
@RequiredArgsConstructor
public class StatsController {

    private final StatsQueryService queryService;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<StatsOverviewResponse>> overview(@RequestParam Long eventId) {
        StatsOverviewResponse response = new StatsOverviewResponse(eventId, queryService.getTotal(eventId));
        return ResponseEntity.ok(ApiResponse.success("이벤트 전체 집계 조회 성공", response));
    }

    @GetMapping("/timeline")
    public ResponseEntity<ApiResponse<StatsTimelineResponse>> timeline(
            @RequestParam Long eventId,
            @RequestParam(defaultValue = "24") int size
    ) {
        StatsTimelineResponse response = new StatsTimelineResponse(eventId, queryService.getTimeline(eventId, clamp(size, 1, 24 * 14)));
        return ResponseEntity.ok(ApiResponse.success("실시간 타임라인 조회 성공", response));
    }

    private int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }
}
