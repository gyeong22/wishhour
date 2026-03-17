package com.star.wishhourbe.countryapi.dto;

/**
 * Country detection result used by country API flow.
 */
public record DetectedCountry(
        long countryId,
        String countryName,
        String countryCode,
        String countrySource,
        String clientIp
) {
}

