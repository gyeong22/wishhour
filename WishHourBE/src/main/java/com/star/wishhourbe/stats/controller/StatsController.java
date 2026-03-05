package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.stats.dto.RealtimeStatsResponse;
import com.star.wishhourbe.stats.service.StatsQueryService;
import org.springframework.web.bind.annotation.*;

/**
 * Public realtime stats API (Redis read model).
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsQueryService queryService;

    public StatsController(StatsQueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping("/realtime")
    public RealtimeStatsResponse realtime(
            @RequestParam(defaultValue = "minute") String unit,
            @RequestParam(defaultValue = "60") int size,
            @RequestParam(defaultValue = "10") int kwSize
    ) {
        long total = queryService.getTotal();
        var timeline = queryService.getTimeline(unit, clamp(size, 1, 600));
        var topKeywords = queryService.getTopKeywords(clamp(kwSize, 1, 100));
        return new RealtimeStatsResponse(total, timeline, topKeywords);
    }

    private int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }
}