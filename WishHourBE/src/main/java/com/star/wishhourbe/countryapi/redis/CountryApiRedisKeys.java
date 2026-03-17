package com.star.wishhourbe.countryapi.redis;

/**
 * Redis key naming for country/category top-target MVP.
 */
public final class CountryApiRedisKeys {
    private CountryApiRedisKeys() {
    }

    public static final String TARGET_SEQ = "mvp:target:seq";
    public static final String WISH_EVENT_SEQ = "mvp:wish:event:seq";

    public static String targetLookupKey(String categoryCode) {
        return "mvp:target:lookup:" + categoryCode;
    }

    public static String targetMetaKey(long targetId) {
        return "mvp:target:meta:" + targetId;
    }

    public static String countryCategoryTopKey(long countryId, String categoryCode) {
        return "mvp:top:country:" + countryId + ":category:" + categoryCode;
    }
}

