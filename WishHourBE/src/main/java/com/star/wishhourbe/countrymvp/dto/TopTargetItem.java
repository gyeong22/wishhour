package com.star.wishhourbe.countrymvp.dto;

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

