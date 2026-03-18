package com.star.wishhourbe.stats.dto;

/**
 * One point in timeline chart.
 * bucket: yyyyMMddHHmm or yyyyMMddHH
 */
public class TimelinePoint {
    private String bucket;
    private long count;

    public TimelinePoint(String bucket, long count) {
        this.bucket = bucket;
        this.count = count;
    }

    public String getBucket() { return bucket; }
    public long getCount() { return count; }
}