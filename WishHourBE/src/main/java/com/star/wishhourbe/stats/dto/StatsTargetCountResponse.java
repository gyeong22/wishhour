package com.star.wishhourbe.stats.dto;

public class StatsTargetCountResponse {

    // category 선택형 타겟 순위 응답.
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
