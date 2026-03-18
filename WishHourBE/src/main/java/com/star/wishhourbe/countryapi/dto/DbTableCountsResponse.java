package com.star.wishhourbe.countryapi.dto;

/**
 * DB seed verification counts.
 */
public record DbTableCountsResponse(
        long countryCount,
        long targetCount,
        long wishCount,
        long activeTargetWishCount
) {
}

