package com.star.wishhourbe.analysis.counting.controller;

import com.star.wishhourbe.analysis.counting.dto.TargetStatsItemResponse;
import com.star.wishhourbe.analysis.counting.service.TargetStatsQueryService;
import com.star.wishhourbe.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/stats")
@RequiredArgsConstructor
public class TargetStatsController {

    private final TargetStatsQueryService targetStatsQueryService;

    @GetMapping("/targets/top")
    public ResponseEntity<ApiResponse<List<TargetStatsItemResponse>>> topTargets(
            @RequestParam(name = "stats_type") String statsType,
            @RequestParam(required = false) Long eventId,
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        List<TargetStatsItemResponse> response = targetStatsQueryService.getStats(statsType, eventId, limit);
        return ResponseEntity.ok(ApiResponse.success("타겟 통계 top 10 조회 성공", response));
    }
}
