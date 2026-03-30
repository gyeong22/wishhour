package com.star.wishhourbe.realtime.dto;

import com.star.wishhourbe.outbox.dto.WishCreatedEvent;
import com.star.wishhourbe.wish.dto.WishPreviewFormatter;

public record RealtimeWishEventResponse(
        Long wishId,
        String nickname,
        String content,
        String country
) {
    public static RealtimeWishEventResponse from(WishCreatedEvent event) {
        return new RealtimeWishEventResponse(
                event.wishId(),
                event.nickname(),
                WishPreviewFormatter.buildPreview(event.content()),
                event.country()
        );
    }
}
