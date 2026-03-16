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

    private Long writerId; // TODO writer로 바꾸기

    private Country country; // TODO country entity 수정

    private String nickname;

    private String content;

    private WishStatus status;

    private RecipientType recipientType;

    private Long recipientUserId; // TODO recipientUser로 바꾸기

    private Long recipientTargetId; // TODO recipientTarget으로 바꾸기

    // private Keywords[] keywords;

    // private KeywordCategories[] keywordCategories;

    private Instant createdAt; // TODO offset쓸지 확인

    private Instant updatedAt;

    private Long eventId;
}
