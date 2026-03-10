package com.star.wishhourbe.realtime.controller;

import com.star.wishhourbe.realtime.service.RealtimeWishService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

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


}
