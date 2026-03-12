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
@CrossOrigin(origins = "*")
public class RealtimeWishController {
    private final RealtimeWishService realtimeWishService;

    @GetMapping(value="/stream", produces="text/event-stream")
    public SseEmitter stream() {
        return realtimeWishService.connect("global");
    }

    // 테스트용 API
    @PostMapping("/stream/test")
    public ResponseEntity<Void> testBroadcast() {
        realtimeWishService.broadcast(
                "global",
                new RealtimeWishEventResponse(
                        1L,
                        "테스트 소원입니다.",
                        "KR",
                        Instant.now()
                )
        );
        return ResponseEntity.ok().build();
    }

}
