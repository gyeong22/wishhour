package com.star.wishhourbe.countrymvp.dto;

/**
 * Country detection result used by MVP flow.
 */
public record DetectedCountry(
        long countryId,
        String countryName,
        String countrySource,
        String clientIp
) {
}

