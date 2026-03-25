package com.star.wishhourbe.stats.dto;

public class StatsOverviewResponse {

    private final Long eventId;
    private final long total;
    private final long userTotal;
    private final long targetTotal;

    public StatsOverviewResponse(Long eventId, long total, long userTotal, long targetTotal) {
        this.eventId = eventId;
        this.total = total;
        this.userTotal = userTotal;
        this.targetTotal = targetTotal;
    }

    public Long getEventId() {
        return eventId;
    }

    public long getTotal() {
        return total;
    }

    public long getUserTotal() {
        return userTotal;
    }

    public long getTargetTotal() {
        return targetTotal;
    }
}
