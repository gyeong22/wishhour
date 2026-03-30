package com.star.wishhourbe.report.dto;

import com.star.wishhourbe.report.entity.ReportReasonType;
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

    private ReportReasonType reasonType;      // enum 코드값
    private String reasonDisplayName;         // 한글 표시값
    private String detailReason;              // 기타 상세 사유

    private ReportStatus status;
    private Instant createdAt;
}
