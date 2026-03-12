package com.star.wishhourbe.report.service;

import com.star.wishhourbe.report.dto.ReportDetailResponse;

public interface ReportService {
    ReportDetailResponse getMyReportDetail(Long reportId, Long userId);
}
