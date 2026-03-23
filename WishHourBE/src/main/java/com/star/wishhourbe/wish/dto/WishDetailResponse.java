package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.entity.WishStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.time.OffsetDateTime;

@Builder
@Getter
@AllArgsConstructor
public class WishDetailResponse {
    private Long wishId;

    private String country;

    private String nickname;

    private String content;

    private WishStatus status;

    private RecipientType recipientType;

    private String recipientUser;

    private String recipientTarget;

    // private Keywords[] keywords;

    // private KeywordCategories[] keywordCategories;

    private Instant createdAt; // TODO offset쓸지 확인

    private Instant updatedAt;

    private Long eventId;
}
