package com.star.wishhourbe.report.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 신고 카테고리
 */
@Getter
@RequiredArgsConstructor
public enum ReportCategory {

    INAPPROPRIATE_CONTENT("부적절한 내용"),
    HARASSMENT("괴롭힘"),
    SPAM("스팸"),
    SCAM("사기"),
    VIOLENT_CONTENT("폭력적인 내용"),
    MISINFORMATION("잘못된 정보"),
    COPYRIGHT_VIOLATION("저작권 침해"),
    OTHER("기타");

    private final String displayName;

}
