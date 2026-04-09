package com.star.wishhourbe.stats.controller;

import com.star.wishhourbe.stats.dto.WishActivatedRequest;
import com.star.wishhourbe.stats.service.StatsAggregationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

/**
 * Internal test endpoint.
 * Use this before wiring real domain flow.
 */
@RestController
@RequestMapping("/internal/dev")
public class DevStatsController {

    private static final ZoneOffset KST_OFFSET = ZoneOffset.ofHours(9);
    private final StatsAggregationService aggregationService;

    public DevStatsController(StatsAggregationService aggregationService) {
        this.aggregationService = aggregationService;
    }

    @PostMapping("/wish-activated")
    public ResponseEntity<Void> activate(@Valid @RequestBody WishActivatedRequest req) {
        Instant at = (req.getActivatedAt() == null || req.getActivatedAt().isBlank())
                ? Instant.now()
                : LocalDateTime.parse(req.getActivatedAt()).toInstant(KST_OFFSET);

        aggregationService.onWishActivated(req.getEventId(), req.getCountryId(), at);
        return ResponseEntity.ok().build();
    }
}
