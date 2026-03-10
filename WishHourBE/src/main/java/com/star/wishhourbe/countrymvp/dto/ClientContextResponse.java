package com.star.wishhourbe.countrymvp.dto;

import java.time.OffsetDateTime;

/**
 * Response returned when FE requests initial client context.
 */
public record ClientContextResponse(
        long detectedCountryId,
        String detectedCountryName,
        String countrySource,
        String clientIp,
        OffsetDateTime detectedAt
) {
}

