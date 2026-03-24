package com.star.wishhourbe.stats.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * Dev API request for simulating "wish activated" event.
 */
public class WishActivatedRequest {
    @NotNull
    private Long eventId;

    @NotNull
    private Long countryId;

    // ISO-8601 string. Example: 2026-03-05T15:30:00
    // If null/blank, server current time is used.
    private String activatedAt;

    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }

    public Long getCountryId() { return countryId; }
    public void setCountryId(Long countryId) { this.countryId = countryId; }

    public String getActivatedAt() { return activatedAt; }
    public void setActivatedAt(String activatedAt) { this.activatedAt = activatedAt; }
}
