package com.star.wishhourbe.event.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
public class EventCreateResponse {
    private Long eventId;

    private String name;

    private Integer year;

    private Instant startAt;

    private Instant endsAt;
}
