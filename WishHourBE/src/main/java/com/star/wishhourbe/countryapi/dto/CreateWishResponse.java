package com.star.wishhourbe.countryapi.dto;

import java.time.OffsetDateTime;

/**
 * MVP wish creation response.
 */
public record CreateWishResponse(
        long wishEventId,
        long countryId,
        String countrySource,
        String clientIp,
        long targetId,
        String targetName,
        String categoryCode,
        double targetScore,
        OffsetDateTime createdAt
) {
}

