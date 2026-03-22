package com.star.wishhourbe.report.dto;

import com.star.wishhourbe.report.entity.ReportReasonType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReportCreateRequest(
        @NotNull(message="신고 사유는 필수입니다.")
        ReportReasonType reasonType,

        @Size(max=200, message="상세 신고 사유는 200자 이하여야 합니다.")
        String detailReason
) {
}
