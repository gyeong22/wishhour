package com.star.wishhourbe.event.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.event.dto.EventCreateRequest;
import com.star.wishhourbe.event.dto.EventCreateResponse;
import com.star.wishhourbe.event.dto.EventDetailResponse;
import com.star.wishhourbe.event.dto.EventUpdateRequest;
import com.star.wishhourbe.event.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@RequiredArgsConstructor
@Slf4j
public class EventController {

    private final EventService eventService;

    @PostMapping
    public ResponseEntity<ApiResponse<EventCreateResponse>> createEvent(
            @Valid @RequestBody EventCreateRequest request){
        EventCreateResponse res = eventService.createEvent(request);
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EventDetailResponse>>> getEvents() {
        List<EventDetailResponse> events = eventService.getAllEvents();
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<ApiResponse<EventDetailResponse>> getEvent(
            @PathVariable Long eventId
    ) {
        EventDetailResponse res = eventService.getEvent(eventId);

        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PatchMapping("/{eventId}")
    public ResponseEntity<ApiResponse<EventDetailResponse>> patchEvent(
            @PathVariable Long eventId,
            @Valid @RequestBody EventUpdateRequest request
    ) {
        EventDetailResponse res = eventService.patchEvent(eventId, request);

        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<ApiResponse<Long>> deleteEvent(
            @PathVariable Long eventId
    ) {
        Long deletedEventId = eventService.deleteEvent(eventId);
        return ResponseEntity.ok(ApiResponse.success(deletedEventId));
    }

}
