package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.service.StatsProjectionQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stats/projection")
@RequiredArgsConstructor
public class StatsProjectionController {

    private final StatsProjectionQueryService statsProjectionQueryService;

    @GetMapping("/hourly")
    public List<StatsHourlyPointResponse> hourly(
            @RequestParam Long eventId,
            @RequestParam(required = false) Long countryId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "24") int hours
    ) {
        return statsProjectionQueryService.getHourlyTrend(eventId, countryId, categoryId, hours);
    }

    @GetMapping("/countries")
    public List<StatsAxisCountResponse> countries(@RequestParam Long eventId) {
        return statsProjectionQueryService.getCountryCounts(eventId);
    }

    @GetMapping("/categories")
    public List<StatsAxisCountResponse> categories(
            @RequestParam Long eventId,
            @RequestParam Long countryId
    ) {
        return statsProjectionQueryService.getCategoryCounts(eventId, countryId);
    }

    @GetMapping("/targets")
    public List<StatsTargetCountResponse> targets(
            @RequestParam Long eventId,
            @RequestParam(defaultValue = "20") int size
    ) {
        return statsProjectionQueryService.getTargetCounts(eventId, size);
    }
}
