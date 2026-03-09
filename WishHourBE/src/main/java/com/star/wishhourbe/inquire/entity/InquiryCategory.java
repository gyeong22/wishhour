package com.star.wishhourbe.inquire.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 문의 카테고리
 */
@Getter
@RequiredArgsConstructor
public enum InquiryCategory {

    BUG_REPORT("버그 신고"),
    FEATURE_REQUEST("기능 요청"),
    GENERAL_INQUIRY("일반 문의"),
    ACCOUNT_ISSUE("계정 문제"),
    OTHER("기타");

    private final String displayName;

}
