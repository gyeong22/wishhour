package com.star.wishhourbe.stats.dto;

public class StatsOverviewResponse {

    private final Long eventId;
    private final long total;

    public StatsOverviewResponse(Long eventId, long total) {
        this.eventId = eventId;
        this.total = total;
    }

    public Long getEventId() {
        return eventId;
    }

    public long getTotal() {
        return total;
    }
}
