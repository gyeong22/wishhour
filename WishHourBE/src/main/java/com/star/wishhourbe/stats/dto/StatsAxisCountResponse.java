package com.star.wishhourbe.stats.dto;

public class StatsAxisCountResponse {

    private Long axisId;
    private Long wishCount;

    public StatsAxisCountResponse(Long axisId, Long wishCount) {
        this.axisId = axisId;
        this.wishCount = wishCount;
    }

    public Long getAxisId() {
        return axisId;
    }

    public Long getWishCount() {
        return wishCount;
    }
}
