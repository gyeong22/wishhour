package com.star.wishhourbe.analysis.counting.dto;

public class UserStatsItemResponse {

    private final Long groupId;
    private final String representationName;
    private final long count;
    private final int rank;
    private final Long eventId;

    public UserStatsItemResponse(Long groupId, String representationName, long count, int rank, Long eventId) {
        this.groupId = groupId;
        this.representationName = representationName;
        this.count = count;
        this.rank = rank;
        this.eventId = eventId;
    }

    public Long getGroupId() {
        return groupId;
    }

    public String getRepresentationName() {
        return representationName;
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

