package com.star.wishhourbe.countrymvp.dto;

import java.util.List;

/**
 * Top targets result for a selected country + category.
 */
public record TopTargetsResponse(
        long countryId,
        String categoryCode,
        int limit,
        List<TopTargetItem> items
) {
}

