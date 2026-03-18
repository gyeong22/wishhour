package com.star.wishhourbe.countryapi.dto;

/**
 * DB query result item for country/category top targets.
 */
public record DbTopTargetItem(
        long targetId,
        String name,
        String categoryCode,
        long wishCount
) {
}

