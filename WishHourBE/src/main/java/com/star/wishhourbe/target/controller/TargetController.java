package com.star.wishhourbe.target.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.*;
import com.star.wishhourbe.target.service.TargetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishes/targets")
@RequiredArgsConstructor
public class TargetController {

    private final TargetService targetService;

    @PostMapping
    public ResponseEntity<ApiResponse<TargetCreateResponse>> createTarget(
            @Valid @RequestBody TargetCreateRequest request) {
        Long targetId = targetService.createTarget(request);
        return ResponseEntity.ok(ApiResponse.success("target create success", new TargetCreateResponse(targetId)));
    }

    @GetMapping("/{targetId}")
    public ResponseEntity<ApiResponse<TargetDetailResponse>> getTarget(@PathVariable Long targetId) {
        TargetDetailResponse result = targetService.getTarget(targetId);
        return ResponseEntity.ok(ApiResponse.success("target get success", result));
    }

    @GetMapping(params = "name")
    public ResponseEntity<ApiResponse<OffsetPageResponse<TargetDetailResponse>>> getTargetByName(
            @RequestParam String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        OffsetPageResponse<TargetDetailResponse> result = targetService.getTargetByName(name, page, size);
        return ResponseEntity.ok(ApiResponse.success("target name lookup success", result));
    }

    @PatchMapping("/{targetId}")
    public ResponseEntity<ApiResponse<TargetDetailResponse>> updateTarget(
            @PathVariable Long targetId,
            @Valid @RequestBody TargetUpdateRequest request) {
        TargetDetailResponse result = targetService.updateTarget(targetId, request);
        return ResponseEntity.ok(ApiResponse.success("target update success", result));
    }

    @DeleteMapping("/{targetId}")
    public ResponseEntity<ApiResponse<Void>> deleteTarget(@PathVariable Long targetId) {
        targetService.deleteTarget(targetId);
        return ResponseEntity.ok(ApiResponse.successWithoutData("target delete success"));
    }

    @GetMapping(params = "!name")
    public ResponseEntity<ApiResponse<OffsetPageResponse<TargetDto>>> searchTargets(
            @ModelAttribute TargetSearchRequest request) {
        OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);
        return ResponseEntity.ok(ApiResponse.success("target search success", result));
    }

    @GetMapping("/suggest")
    public ResponseEntity<ApiResponse<List<TargetSuggestionResponse>>> suggestTargets(
            @RequestParam String q,
            @RequestParam(defaultValue = "3") int size
    ) {
        List<TargetSuggestionResponse> result = targetService.suggestTargets(q, size);
        return ResponseEntity.ok(ApiResponse.success("target suggestion success", result));
    }
}
