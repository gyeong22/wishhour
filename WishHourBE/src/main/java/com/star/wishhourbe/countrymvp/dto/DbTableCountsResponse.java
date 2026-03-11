package com.star.wishhourbe.countrymvp.dto;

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

