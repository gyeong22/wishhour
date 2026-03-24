package com.star.wishhourbe.stats.dto;

import java.util.List;

public class StatsTimelineResponse {

    private final Long eventId;
    private final List<TimelinePoint> timeline;

    public StatsTimelineResponse(Long eventId, List<TimelinePoint> timeline) {
        this.eventId = eventId;
        this.timeline = timeline;
    }

    public Long getEventId() {
        return eventId;
    }

    public List<TimelinePoint> getTimeline() {
        return timeline;
    }
}
