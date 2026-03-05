package com.star.wishhourbe.stats.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * Dev API request for simulating "wish activated" event.
 */
public class WishActivatedRequest {
    @NotNull
    private Long countryId;

    private List<Long> keywordIds;

    // ISO-8601 string. Example: 2026-03-05T15:30:00
    // If null/blank, server current time is used.
    private String activatedAt;

    public Long getCountryId() { return countryId; }
    public void setCountryId(Long countryId) { this.countryId = countryId; }

    public List<Long> getKeywordIds() { return keywordIds; }
    public void setKeywordIds(List<Long> keywordIds) { this.keywordIds = keywordIds; }

    public String getActivatedAt() { return activatedAt; }
    public void setActivatedAt(String activatedAt) { this.activatedAt = activatedAt; }
}