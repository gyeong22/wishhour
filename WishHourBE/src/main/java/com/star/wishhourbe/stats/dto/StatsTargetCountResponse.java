package com.star.wishhourbe.stats.dto;

public class StatsTargetCountResponse {

    private Long targetId;
    private long wishCount;

    public StatsTargetCountResponse(Long targetId, long wishCount) {
        this.targetId = targetId;
        this.wishCount = wishCount;
    }

    public Long getTargetId() {
        return targetId;
    }

    public long getWishCount() {
        return wishCount;
    }
}
