package com.star.wishhourbe.stats.dto;

import java.time.Instant;

public class StatsHourlyPointResponse {

    private Instant bucketHour;
    private long wishCount;

    public StatsHourlyPointResponse(Instant bucketHour, long wishCount) {
        this.bucketHour = bucketHour;
        this.wishCount = wishCount;
    }

    public Instant getBucketHour() {
        return bucketHour;
    }

    public long getWishCount() {
        return wishCount;
    }
}
