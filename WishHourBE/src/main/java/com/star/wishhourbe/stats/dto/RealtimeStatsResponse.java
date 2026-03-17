package com.star.wishhourbe.stats.dto;

import java.util.List;

/**
 * API response model for /api/stats/realtime.
 */
public class RealtimeStatsResponse {
    private long total;
    private List<TimelinePoint> timeline;
    private List<KeywordRank> topKeywords;

    public RealtimeStatsResponse(long total, List<TimelinePoint> timeline, List<KeywordRank> topKeywords) {
        this.total = total;
        this.timeline = timeline;
        this.topKeywords = topKeywords;
    }

    public long getTotal() { return total; }
    public List<TimelinePoint> getTimeline() { return timeline; }
    public List<KeywordRank> getTopKeywords() { return topKeywords; }
}