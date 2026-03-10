package com.star.wishhourbe.realtime.service;

import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.sse.EmitterManager;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RealtimeWishService {
    private final EmitterManager emitterManager;

    public SseEmitter connect(String channel) {
        SseEmitter emitter = new SseEmitter(60L * 60 * 1000); // SSE 연결 유지 시간 (1시간)
        String emitterId = UUID.randomUUID().toString();

        emitterManager.add(channel, emitterId, emitter);

        // emitter 연결 제거 -> 메모리 누수 방지
        emitter.onCompletion(() -> emitterManager.remove(channel, emitterId));
        emitter.onTimeout(() -> emitterManager.remove(channel, emitterId));
        emitter.onError((e) -> emitterManager.remove(channel, emitterId));

        try {
            emitter.send(SseEmitter.event()
                    .name("connect")
                    .data("connected"));
        } catch (Exception e) {
            emitterManager.remove(channel, emitterId);
        }

        return emitter;
    }

    @Scheduled(fixedRate = 15000)
    public void sendHeartbeat() {
        Map<String, SseEmitter> emitters = emitterManager.getEmitters("global");

        for(Map.Entry<String, SseEmitter> entry : emitters.entrySet()) {
            String emitterId = entry.getKey();
            SseEmitter emitter = entry.getValue();

            try {
                emitter.send(SseEmitter.event()
                        .name("heartbeat")
                        .data("ping"));
            } catch (Exception e) {
                emitterManager.remove("global", emitterId);
                try {
                    emitter.complete();
                } catch (Exception ignored) {

                }
            }
        }
    }

    public void broadcast(String channel, RealtimeWishEventResponse event) {
        channel = "global";
        Map<String, SseEmitter> emitters = emitterManager.getEmitters(channel);

        for(Map.Entry<String, SseEmitter> entry : emitters.entrySet()) {
            String emitterId = entry.getKey();
            SseEmitter emitter = entry.getValue();

            try {
                emitter.send(SseEmitter.event()
                        .name("wish-created")
                        .data(event));
            } catch (Exception e) {
                emitterManager.remove(channel, emitterId);
                try {
                    emitter.complete();
                } catch (Exception ignored) {

                }
            }
        }
    }

}
