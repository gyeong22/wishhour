package com.star.wishhourbe.countryapi.dto;

import java.time.OffsetDateTime;

/**
 * Response returned when FE requests initial client context.
 */
public record ClientContextResponse(
        long detectedCountryId,
        String detectedCountryName,
        String detectedCountryCode,
        String countrySource,
        String clientIp,
        OffsetDateTime detectedAt
) {
}

