package com.star.wishhourbe.realtime.dto;

import java.time.Instant;

public record RealtimeWishEventResponse(
        Long wishId,
        String content,
        String countryCode,
        Instant createdAt
) {
}
