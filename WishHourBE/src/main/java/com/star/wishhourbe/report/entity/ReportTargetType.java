package com.star.wishhourbe.report.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 신고 대상 유형
 */
@Getter
@RequiredArgsConstructor
public enum ReportTargetType {

    // USER("사용자"),

    WISH("소원");

    private final String displayName;


}
