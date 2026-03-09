package com.star.wishhourbe.report.dto;

import com.star.wishhourbe.report.entity.ReportStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class AdminReportDetailResponse {
    private Long reportId;
    private AdminReportWishResponse wish;
    private Long reporterUserId;
    private String reason;
    private ReportStatus status;
    private Instant createdAt;
}
