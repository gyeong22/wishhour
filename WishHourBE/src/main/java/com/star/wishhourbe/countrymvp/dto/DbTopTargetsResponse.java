package com.star.wishhourbe.countrymvp.dto;

import java.util.List;

/**
 * DB query response for country/category top targets.
 */
public record DbTopTargetsResponse(
        long countryId,
        String categoryCode,
        int limit,
        List<DbTopTargetItem> items
) {
}

