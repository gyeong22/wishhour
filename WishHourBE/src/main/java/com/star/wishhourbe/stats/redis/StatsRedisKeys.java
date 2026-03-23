package com.star.wishhourbe.stats.redis;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Redis key naming rules for stats.
 * Keeping all key formats in one place prevents typo bugs.
 */

public final class StatsRedisKeys {
    private StatsRedisKeys(){

    }

    public static final String TOTAL = "stats:total";
    public static final String KW_ZSET = "stats:kw";

    private static final DateTimeFormatter MINUTE_FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmm");
    private static final DateTimeFormatter HOUR_FMT = DateTimeFormatter.ofPattern("yyyyMMddHH");

    public static String minuteKey(LocalDateTime t){
        return "stats:minute:" + t.format(MINUTE_FMT);
    }

    public static String hourKey(LocalDateTime t) {
        return "stats:hour:" + t.format(HOUR_FMT);
    }

    public static String countryKey(long countryId) {
        return "stats:country:" + countryId;
    }

    public static String eventTotalKey(long eventId) {
        return "stats:event:" + eventId + ":total";
    }

    public static String eventHourKey(long eventId, LocalDateTime t) {
        return "stats:event:" + eventId + ":hour:" + t.format(HOUR_FMT);
    }

    public static String eventCountryKey(long eventId, long countryId) {
        return "stats:event:" + eventId + ":country:" + countryId;
    }
}
