package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class InboxWishDto {

    private Long wishId;
    private Long countryId;
    private String preview;
    private Instant createdAt;

    private static final int PREVIEW_MAX_LENGTH = 30;

    public static InboxWishDto from(Wish wish) {
        return new InboxWishDto(
                wish.getId(),
                wish.getCountry() != null ? wish.getCountry().getId() : null,
                buildPreview(wish),
                wish.getCreatedAt()
        );
    }

    private static String buildPreview(Wish wish) {
        if (wish.getStatus() != WishStatus.ACTIVE) {
            return wish.getStatus().getMessage();
        }

        String content = wish.getContent();
        if (content.length() <= PREVIEW_MAX_LENGTH) {
            return content;
        }
        return content.substring(0, PREVIEW_MAX_LENGTH) + "...";
    }
}
