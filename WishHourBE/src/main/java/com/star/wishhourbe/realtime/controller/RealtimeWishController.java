package com.star.wishhourbe.realtime.controller;

import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.service.RealtimeWishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/wishes")
@RequiredArgsConstructor
public class RealtimeWishController {
    private final RealtimeWishService realtimeWishService;

    @GetMapping(value="/stream", produces="text/event-stream")
    public SseEmitter stream() {
        System.out.println("=== SSE stream 진입 ===");
        return realtimeWishService.connect("global");
    }


}
