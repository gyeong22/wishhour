package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import lombok.*;

import java.time.Instant;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class WishSummaryResponse {
    private Long wishId;

    private String country;

    private String nickname;

    private String content;

    private RecipientType recipientType;

    private String recipientUser;

    private String recipientTarget;

    private Instant createdAt;

    private Long eventId;

    private String preview;

    private WishStatus status;

    public static String buildPreview(Wish wish) {
        if (wish.getStatus() != WishStatus.ACTIVE) {
            return wish.getStatus().getMessage();
        }

        String content = wish.getContent();
        if (content.length() <= 50) {
            return content;
        }
        return content.substring(0, 50) + "...";
    }

//    public static WishSummaryResponse from(Wish wish) {
//        return WishSummaryResponse.builder()
//                .wishId(wish.getId())
//                .countryId(wish.getCountryId())
//                .nickname(wish.getNickname())
//                .content(wish.getContent())
//                .recipientType(wish.getRecipientType())
//                .recipientUserId(wish.getRecipientUserId())
//                .recipientTargetId(wish.getRecipientTargetId())
//                .createdAt(wish.getCreatedAt())
//                .eventId(wish.getEventId())
//                .preview(buildPreview(wish))
//                .status(wish.getStatus())
//                .build();
//    }
}
