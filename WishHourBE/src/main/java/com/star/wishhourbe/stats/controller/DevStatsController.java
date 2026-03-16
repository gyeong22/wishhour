package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.stats.dto.WishActivatedRequest;
import com.star.wishhourbe.stats.service.StatsAggregationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

/**
 * Internal test endpoint.
 * Use this before wiring real domain flow.
 */
@RestController
@RequestMapping("/internal/dev")
public class DevStatsController {

    private final StatsAggregationService aggregationService;

    public DevStatsController(StatsAggregationService aggregationService) {
        this.aggregationService = aggregationService;
    }

    @PostMapping("/wish-activated")
    public ResponseEntity<Void> activate(@Valid @RequestBody WishActivatedRequest req) {
        LocalDateTime at = (req.getActivatedAt() == null || req.getActivatedAt().isBlank())
                ? LocalDateTime.now()
                : LocalDateTime.parse(req.getActivatedAt());

        aggregationService.onWishActivated(req.getCountryId(), req.getKeywordIds(), at);
        return ResponseEntity.ok().build();
    }
}