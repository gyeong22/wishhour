package com.star.wishhourbe.stats.dto;

/**
 * One point in timeline chart.
 * time: ISO-8601 hour bucket string
 */
public class TimelinePoint {
    private final String time;
    private final long count;

    public TimelinePoint(String time, long count) {
        this.time = time;
        this.count = count;
    }

    public String getTime() { return time; }
    public long getCount() { return count; }
}
