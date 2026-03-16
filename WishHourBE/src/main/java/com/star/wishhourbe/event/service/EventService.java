package com.star.wishhourbe.event.service;

import com.star.wishhourbe.event.dto.EventCreateRequest;
import com.star.wishhourbe.event.dto.EventCreateResponse;
import com.star.wishhourbe.event.dto.EventDetailResponse;
import com.star.wishhourbe.event.dto.EventUpdateRequest;

import java.util.List;

public interface EventService {
    EventCreateResponse createEvent(EventCreateRequest request);

    EventDetailResponse getEvent(Long eventId);

    EventDetailResponse patchEvent(Long eventId, EventUpdateRequest request);

    Long deleteEvent(Long eventId);

    List<EventDetailResponse> getAllEvents();
}
