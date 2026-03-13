package com.star.wishhourbe.realtime.dto;

import com.star.wishhourbe.country.entity.Country;

import java.time.Instant;

public record RealtimeWishEventResponse(
        Long wishId,
        String nickname,
        String content,
        String countryCode,
        Instant createdAt
) {
}
