package com.star.wishhourbe.realtime.controller;

import com.star.wishhourbe.realtime.service.RealtimeWishService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/v1/wishes")
@RequiredArgsConstructor
@Slf4j
public class RealtimeWishController {
    private final RealtimeWishService realtimeWishService;

    @GetMapping(value = "/stream", produces = "text/event-stream")
    public SseEmitter stream(@RequestParam(value = "clientId", required = false) String clientId) {
        log.info("===***=== SSE_CONNECT_REQUEST channel=global clientId={} ===***===", clientId);
        return realtimeWishService.connect("global", clientId);
    }
}
