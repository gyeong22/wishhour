package com.star.wishhourbe.target.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.service.TargetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/wishes/targets")
@RequiredArgsConstructor
public class TargetController {

    private final TargetService targetService;

    // TODO 현재 엘라스틱서치를 이용한 TargetAlias 자동완성 기능을 구현하지 않은 상태로, 이후 타겟 다건조회 관련 기능 전반 수정 필요
    @GetMapping
    public ResponseEntity<ApiResponse<CursorPageResponse<TargetDto>>> searchTargets(
            @ModelAttribute TargetSearchRequest request) {

        CursorPageResponse<TargetDto> result = targetService.searchTargets(request);
        return ResponseEntity.ok(ApiResponse.success("소원 대상 검색 성공", result));
    }
}