package com.star.wishhourbe.report.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 신고 상태
 */
@Getter
@RequiredArgsConstructor
public enum ReportStatus {

    PENDING("대기중"),

    REJECTED("반려"),

    ACCEPTED("승인");

    private final String displayName;

}
