package com.star.wishhourbe.report.service;

import com.star.wishhourbe.report.dto.AdminReportDetailResponse;

public interface ReportAdminService {
    AdminReportDetailResponse getAdminReportDetail(Long reportId);
}
