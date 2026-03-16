package com.star.wishhourbe.event.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.event.dto.EventCreateRequest;
import com.star.wishhourbe.event.dto.EventCreateResponse;
import com.star.wishhourbe.event.dto.EventDetailResponse;
import com.star.wishhourbe.event.dto.EventUpdateRequest;
import com.star.wishhourbe.event.entity.Event;
import com.star.wishhourbe.event.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;

    @Override
    public EventCreateResponse createEvent(EventCreateRequest request) {
        // TODO 검증: startsAt은 EndsAt보다 빠르게
        // +) endsAt은 오늘보다 나중

        Event event = Event.builder()
                .name(request.getName())
                .year(request.getYear())
                .startAt(request.getStartAt())
                .endsAt(request.getEndsAt())
                .build();

        Event savedEvent = eventRepository.save(event);

        return EventCreateResponse.builder()
                .eventId(savedEvent.getId())
                .name(savedEvent.getName())
                .year(savedEvent.getYear())
                .startAt(savedEvent.getStartAt())
                .endsAt(savedEvent.getEndsAt())
                .build();
    }

    @Override
    public EventDetailResponse getEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new CustomException(ErrorCode.EVENT_NOT_FOUND));

        return toDetailResponse(event);
    }


    @Override
    @Transactional
    public EventDetailResponse patchEvent(Long eventId, EventUpdateRequest request) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new CustomException(ErrorCode.EVENT_NOT_FOUND));

        if (request.getName() != null) {
            event.updateName(request.getName());
        }

        if (request.getYear() != null) {
            event.updateYear(request.getYear());
        }

        if (request.getStartAt() != null) {
            event.updateStartAt(request.getStartAt());
        }

        if (request.getEndsAt() != null) {
            event.updateEndsAt(request.getEndsAt());
        }

        return toDetailResponse(event);
    }

    @Override
    @Transactional
    public Long deleteEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new CustomException(ErrorCode.EVENT_NOT_FOUND));

        eventRepository.delete(event);
        return eventId;
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventDetailResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toDetailResponse)
                .toList();
    }



    private EventDetailResponse toDetailResponse(Event event) {
        Instant now = Instant.now();

        boolean active = !now.isBefore(event.getStartAt()) && !now.isAfter(event.getEndsAt());

        return EventDetailResponse.builder()
                .eventId(event.getId())
                .name(event.getName())
                .year(event.getYear())
                .startAt(event.getStartAt())
                .endsAt(event.getEndsAt())
                .active(active)
                .build();
    }
}
