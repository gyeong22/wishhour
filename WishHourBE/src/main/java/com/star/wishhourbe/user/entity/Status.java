package com.star.wishhourbe.user.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum Status {

    ACTIVE("정상 이용 가능 유저"),
    BLOCKED("블락된 유저");

    private final String message;
}
