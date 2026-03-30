package com.star.wishhourbe.report.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.report.dto.AdminReportDetailResponse;
import com.star.wishhourbe.report.service.ReportAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/admin/reports")
public class ReportAdminController {

    private final ReportAdminService reportAdminService;

    @GetMapping("/{reportId}")
    public ApiResponse<AdminReportDetailResponse> getAdminReportDetail(@PathVariable Long reportId) {
        AdminReportDetailResponse response = reportAdminService.getAdminReportDetail(reportId);

        return ApiResponse.success("신고 내용 조회 성공", response);
    }
}
