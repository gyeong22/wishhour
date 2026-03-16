package com.star.wishhourbe.event.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class EventUpdateRequest {
    private String name;
    private Integer year;
    private Instant startAt;
    private Instant endsAt;
}