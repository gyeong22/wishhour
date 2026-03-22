package com.star.wishhourbe.report.dto;

import com.star.wishhourbe.report.entity.ReportStatus;

import java.time.Instant;

public record ReportCreateResponse(
        Long reportId,
        Long wishId,
        ReportStatus reportStatus,
        Instant createdAt
) {

}
