package com.star.wishhourbe.target.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetCreateRequest;
import com.star.wishhourbe.target.dto.TargetCreateResponse;
import com.star.wishhourbe.target.dto.TargetDetailResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.dto.TargetUpdateRequest;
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
    public ResponseEntity<ApiResponse<CursorPageResponse<TargetDetailResponse>>> getTargetByName(
            @RequestParam String name,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "10") int size) {
        CursorPageResponse<TargetDetailResponse> result = targetService.getTargetByName(name, cursor, size);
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
    public ResponseEntity<ApiResponse<CursorPageResponse<TargetDto>>> searchTargets(
            @ModelAttribute TargetSearchRequest request) {
        CursorPageResponse<TargetDto> result = targetService.searchTargets(request);
        return ResponseEntity.ok(ApiResponse.success("target search success", result));
    }
}
