package com.star.wishhourbe.report.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.report.dto.ReportCreateRequest;
import com.star.wishhourbe.report.dto.ReportCreateResponse;
import com.star.wishhourbe.report.dto.ReportDetailResponse;
import com.star.wishhourbe.report.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ReportController {
    private final ReportService reportService;

    // 내가 한 신고 단건 조회
    @GetMapping("/api/v1/support/reports/{reportId}")
    public ResponseEntity<ApiResponse<ReportDetailResponse>> getMyReportDetail(
            @PathVariable Long reportId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ){
        Long userId = userDetails.getUserId();
        ReportDetailResponse response = reportService.getMyReportDetail(reportId, userId);
        return ResponseEntity.ok(ApiResponse.success("내 신고 내역 조회 성공", response));
    }

    @PostMapping("/api/v1/wishes/{wishId}/reports")
    public ResponseEntity<ApiResponse<ReportCreateResponse>> createReport(
            @PathVariable Long wishId,
            @Valid @RequestBody ReportCreateRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
            ){
        ReportCreateResponse response = reportService.createReport(
                wishId, userDetails.getUserId(), request
        );

        return ResponseEntity.ok(ApiResponse.success("신고 완료", response));
    }

}
