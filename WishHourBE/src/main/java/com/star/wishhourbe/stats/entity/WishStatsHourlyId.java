package com.star.wishhourbe.stats.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.Instant;

@Embeddable
@Getter
@EqualsAndHashCode
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class WishStatsHourlyId implements Serializable {

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Column(name = "recipient_type", nullable = false, length = 20)
    private String recipientType;

    @Column(name = "bucket_hour", nullable = false)
    private Instant bucketHour;

    // 0 means "all countries" for the hourly aggregate.
    @Column(name = "country_id", nullable = false)
    private Long countryId;

    // 0 means "all categories" for the hourly aggregate.
    @Column(name = "category_id", nullable = false)
    private Long categoryId;
}
