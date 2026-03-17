package com.star.wishhourbe.stats.dto;

/**
 * Ranked keyword score from Redis ZSET.
 */
public class KeywordRank {
    private long keywordId;
    private double score;

    public KeywordRank(long keywordId, double score) {
        this.keywordId = keywordId;
        this.score = score;
    }

    public long getKeywordId() { return keywordId; }
    public double getScore() { return score; }
}
