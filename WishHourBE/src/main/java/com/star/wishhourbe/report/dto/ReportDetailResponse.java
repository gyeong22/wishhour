package com.star.wishhourbe.report.dto;

import com.star.wishhourbe.report.entity.ReportStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class ReportDetailResponse {
    private Long reportId;
    private ReportWishResponse wish;
    private String reason;
    private ReportStatus status;
    private Instant createdAt;
}
