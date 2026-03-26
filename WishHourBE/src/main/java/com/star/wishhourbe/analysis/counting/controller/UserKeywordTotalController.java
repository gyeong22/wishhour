package com.star.wishhourbe.analysis.counting.controller;

import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalCreateRequest;
import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalResponse;
import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalUpdateRequest;
import com.star.wishhourbe.analysis.counting.service.UserKeywordTotalService;
import com.star.wishhourbe.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/stats/user-keyword-totals")
@RequiredArgsConstructor
public class UserKeywordTotalController {

    private final UserKeywordTotalService userKeywordTotalService;

    @PostMapping
    public ResponseEntity<ApiResponse<UserKeywordTotalResponse>> create(
            @Valid @RequestBody UserKeywordTotalCreateRequest request
    ) {
        UserKeywordTotalResponse response = userKeywordTotalService.create(request);
        return ResponseEntity.ok(ApiResponse.success("user keyword total create success", response));
    }

    @GetMapping("/{userId}/{keywordId}")
    public ResponseEntity<ApiResponse<UserKeywordTotalResponse>> get(
            @PathVariable Long userId,
            @PathVariable Long keywordId
    ) {
        UserKeywordTotalResponse response = userKeywordTotalService.get(userId, keywordId);
        return ResponseEntity.ok(ApiResponse.success("user keyword total get success", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserKeywordTotalResponse>>> listByUser(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        List<UserKeywordTotalResponse> response = userKeywordTotalService.listByUser(userId, limit);
        return ResponseEntity.ok(ApiResponse.success("user keyword total list success", response));
    }

    @GetMapping("/users/{userId}/top10")
    public ResponseEntity<ApiResponse<List<UserKeywordTotalResponse>>> top10ByUser(
            @PathVariable Long userId
    ) {
        List<UserKeywordTotalResponse> response = userKeywordTotalService.listByUser(userId, 10);
        return ResponseEntity.ok(ApiResponse.success("user keyword total top10 success", response));
    }

    @PatchMapping("/{userId}/{keywordId}")
    public ResponseEntity<ApiResponse<UserKeywordTotalResponse>> update(
            @PathVariable Long userId,
            @PathVariable Long keywordId,
            @Valid @RequestBody UserKeywordTotalUpdateRequest request
    ) {
        UserKeywordTotalResponse response = userKeywordTotalService.update(userId, keywordId, request);
        return ResponseEntity.ok(ApiResponse.success("user keyword total update success", response));
    }

    @DeleteMapping("/{userId}/{keywordId}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long userId,
            @PathVariable Long keywordId
    ) {
        userKeywordTotalService.delete(userId, keywordId);
        return ResponseEntity.ok(ApiResponse.successWithoutData("user keyword total delete success"));
    }
}
