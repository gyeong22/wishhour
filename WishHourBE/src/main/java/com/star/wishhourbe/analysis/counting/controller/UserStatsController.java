package com.star.wishhourbe.analysis.counting.controller;

import com.star.wishhourbe.analysis.counting.dto.UserStatsItemResponse;
import com.star.wishhourbe.analysis.counting.service.UserStatsQueryService;
import com.star.wishhourbe.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/stats")
@RequiredArgsConstructor
public class UserStatsController {

    private final UserStatsQueryService userStatsQueryService;

    @GetMapping("/users/{userId}/top")
    public ResponseEntity<ApiResponse<List<UserStatsItemResponse>>> topUserKeywords(
            @PathVariable Long userId,
            @RequestParam Long eventId,
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        List<UserStatsItemResponse> response = userStatsQueryService.getUserStats(userId, eventId, limit);
        return ResponseEntity.ok(ApiResponse.success("user stats top success", response));
    }
}
