package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.service.StatsProjectionQueryService;
import com.star.wishhourbe.wish.entity.RecipientType;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping({"/api/v1/stats/projection", "/api/stats/projection"})
@RequiredArgsConstructor
public class StatsProjectionController {

    private final StatsProjectionQueryService statsProjectionQueryService;

    @GetMapping("/hourly")
    public ResponseEntity<ApiResponse<List<StatsHourlyPointResponse>>> hourly(
            @RequestParam Long eventId,
            @RequestParam(required = false) RecipientType recipientType,
            @RequestParam(required = false) Long countryId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "24") int hours
    ) {
        List<StatsHourlyPointResponse> result =
                statsProjectionQueryService.getHourlyTrend(eventId, recipientType, countryId, categoryId, hours);
        return ResponseEntity.ok(ApiResponse.success("시간대별 집계 조회 성공", result));
    }

    @GetMapping("/countries")
    public ResponseEntity<ApiResponse<List<StatsAxisCountResponse>>> countries(
            @RequestParam Long eventId,
            @RequestParam(required = false) RecipientType recipientType,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Integer size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                "나라별 집계 조회 성공",
                statsProjectionQueryService.getCountryCounts(eventId, recipientType, categoryId, size)
        ));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<StatsAxisCountResponse>>> categories(
            @RequestParam Long eventId,
            @RequestParam Long countryId,
            @RequestParam(required = false) RecipientType recipientType
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                "카테고리별 집계 조회 성공",
                statsProjectionQueryService.getCategoryCounts(eventId, countryId, recipientType)
        ));
    }

    @GetMapping("/targets")
    // 2026-03-23 기준:
    // 타겟 집계는 현재 문서 범위에서 제외됐다.
    // 다만 기존 구현 흔적과 호환 확인을 위해 API는 일단 삭제하지 않고 남긴다.
    // 이후 실제 제거 여부가 확정되면 이 엔드포인트를 같이 정리한다.
    public ResponseEntity<ApiResponse<List<StatsTargetCountResponse>>> targets(
            @RequestParam Long eventId,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                "타겟별 집계 조회 성공",
                statsProjectionQueryService.getTargetCounts(eventId, size)
        ));
    }
}
