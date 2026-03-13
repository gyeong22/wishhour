package com.star.wishhourbe.report.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.report.dto.ReportDetailResponse;
import com.star.wishhourbe.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/support/reports")
public class ReportController {
    private final ReportService reportService;

    // 내가 한 신고 단건 조회
    // TODO : userId 제대로 꺼내기
    @GetMapping("/{reportId}")
    public ApiResponse<ReportDetailResponse> getMyReportDetail(
            @PathVariable Long reportId
            //Long userId
    ){
        Long userId = 1L;
        ReportDetailResponse response = reportService.getMyReportDetail(reportId, userId);
        return ApiResponse.success("내 신고 내역 조회 성공", response);
    }
}
