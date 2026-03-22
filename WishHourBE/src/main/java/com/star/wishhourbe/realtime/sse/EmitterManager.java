package com.star.wishhourbe.realtime.sse;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class EmitterManager {
    private final Map<String, Map<String, SseEmitter>> emitters = new ConcurrentHashMap<>();


    public void add(String channel, String emitterId, SseEmitter emitter) {

        emitters.computeIfAbsent(channel, key -> new ConcurrentHashMap<>())
                .put(emitterId, emitter);
    }

    public void remove(String channel, String emitterId) {
        Map<String, SseEmitter> channelEmitters = emitters.get(channel);

        if(channelEmitters != null) {
            System.out.println("=== SSE stream 삭제 ===");
            channelEmitters.remove(emitterId);
        }
    }

    public Map<String, SseEmitter> getEmitters(String channel) {
        return emitters.getOrDefault(channel, Map.of());
    }

    // 연결된 SSE 수 확인 가능
    public int count(String channel) {
        return emitters.getOrDefault(channel, Map.of()).size();
    }
}
