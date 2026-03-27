package com.star.wishhourbatch.wish.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum RecipientType {

    USER("유저"),
    TARGET("비유저 소원대상");

    private final String message;
}
