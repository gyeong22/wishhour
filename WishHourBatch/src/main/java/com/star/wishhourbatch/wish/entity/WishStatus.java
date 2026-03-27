package com.star.wishhourbatch.wish.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum WishStatus {

    ACTIVE("정상"),
    HIDDEN("숨겨진 소원입니다."),
    DELETED("삭제된 소원입니다."),
    REPORTED("신고된 소원입니다.");

    private final String message;
}
