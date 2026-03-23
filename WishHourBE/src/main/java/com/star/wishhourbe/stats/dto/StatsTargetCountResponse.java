package com.star.wishhourbe.stats.dto;

public class StatsTargetCountResponse {

    // 2026-03-23 기준 보류 DTO:
    // targets projection API가 완전히 제거되지는 않았기 때문에 응답 모델도 남겨 둔다.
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
