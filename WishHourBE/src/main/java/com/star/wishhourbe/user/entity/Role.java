package com.star.wishhourbe.user.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum Role {

    USER("일반 유저 계정"),
    ADMIN("관리자 계정");

    private final String message;
}
