package com.star.wishhourbe.analysis.counting.dto;

public class TargetStatsItemResponse {

    private final String statsType;
    private final String entityValue;
    private final long count;
    private final int rank;
    private final Long eventId;

    public TargetStatsItemResponse(String statsType, String entityValue, long count, int rank, Long eventId) {
        this.statsType = statsType;
        this.entityValue = entityValue;
        this.count = count;
        this.rank = rank;
        this.eventId = eventId;
    }

    public String getStatsType() {
        return statsType;
    }

    public String getEntityValue() {
        return entityValue;
    }

    public long getCount() {
        return count;
    }

    public int getRank() {
        return rank;
    }

    public Long getEventId() {
        return eventId;
    }
}

