package com.star.wishhourbe.countryapi.dto;

/**
 * Ranked target item for country/category top query.
 */
public record TopTargetItem(
        long targetId,
        String name,
        String categoryCode,
        double score
) {
}

