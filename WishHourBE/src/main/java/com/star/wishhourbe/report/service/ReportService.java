package com.star.wishhourbe.report.service;

import com.star.wishhourbe.report.dto.ReportCreateRequest;
import com.star.wishhourbe.report.dto.ReportCreateResponse;
import com.star.wishhourbe.report.dto.ReportDetailResponse;
import jakarta.validation.Valid;

public interface ReportService {
    ReportDetailResponse getMyReportDetail(Long reportId, Long userId);

    ReportCreateResponse createReport(Long wishId, Long userId, @Valid ReportCreateRequest request);
}
