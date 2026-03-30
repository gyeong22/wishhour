package com.star.wishhourbe.analysis.counting.controller;

import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalCreateRequest;
import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalResponse;
import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalUpdateRequest;
import com.star.wishhourbe.analysis.counting.service.TargetKeywordTotalService;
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
@RequestMapping("/api/v1/stats/target-keyword-totals")
@RequiredArgsConstructor
public class TargetKeywordTotalController {

    private final TargetKeywordTotalService targetKeywordTotalService;

    @PostMapping
    public ResponseEntity<ApiResponse<TargetKeywordTotalResponse>> create(
            @Valid @RequestBody TargetKeywordTotalCreateRequest request
    ) {
        TargetKeywordTotalResponse response = targetKeywordTotalService.create(request);
        return ResponseEntity.ok(ApiResponse.success("target keyword total create success", response));
    }

    @GetMapping("/{targetId}/{keywordId}")
    public ResponseEntity<ApiResponse<TargetKeywordTotalResponse>> get(
            @PathVariable Long targetId,
            @PathVariable Long keywordId
    ) {
        TargetKeywordTotalResponse response = targetKeywordTotalService.get(targetId, keywordId);
        return ResponseEntity.ok(ApiResponse.success("target keyword total get success", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TargetKeywordTotalResponse>>> listByTarget(
            @RequestParam Long targetId,
            @RequestParam(defaultValue = "20") Integer limit
    ) {
        List<TargetKeywordTotalResponse> response = targetKeywordTotalService.listByTarget(targetId, limit);
        return ResponseEntity.ok(ApiResponse.success("target keyword total list success", response));
    }

    @PatchMapping("/{targetId}/{keywordId}")
    public ResponseEntity<ApiResponse<TargetKeywordTotalResponse>> update(
            @PathVariable Long targetId,
            @PathVariable Long keywordId,
            @Valid @RequestBody TargetKeywordTotalUpdateRequest request
    ) {
        TargetKeywordTotalResponse response = targetKeywordTotalService.update(targetId, keywordId, request);
        return ResponseEntity.ok(ApiResponse.success("target keyword total update success", response));
    }

    @DeleteMapping("/{targetId}/{keywordId}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long targetId,
            @PathVariable Long keywordId
    ) {
        targetKeywordTotalService.delete(targetId, keywordId);
        return ResponseEntity.ok(ApiResponse.successWithoutData("target keyword total delete success"));
    }
}
