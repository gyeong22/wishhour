package com.star.wishhourbe.realtime.sse;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class EmitterManager {
    private final Map<String, Map<String, SseEmitter>> emitters = new ConcurrentHashMap<>();
    private final Map<String, Map<String, String>> emitterConnections = new ConcurrentHashMap<>();

    public void add(String channel, String emitterId, String connectionId, SseEmitter emitter) {
        emitters.computeIfAbsent(channel, key -> new ConcurrentHashMap<>())
                .put(emitterId, emitter);
        emitterConnections.computeIfAbsent(channel, key -> new ConcurrentHashMap<>())
                .put(emitterId, connectionId);
    }

    public String remove(String channel, String emitterId) {
        Map<String, SseEmitter> channelEmitters = emitters.get(channel);
        Map<String, String> channelConnections = emitterConnections.get(channel);
        String connectionId = null;

        if (channelEmitters != null) {
            channelEmitters.remove(emitterId);
        }
        if (channelConnections != null) {
            connectionId = channelConnections.remove(emitterId);
        }
        return connectionId;
    }

    public Map<String, SseEmitter> getEmitters(String channel) {
        return emitters.getOrDefault(channel, Map.of());
    }

    public String getConnectionId(String channel, String emitterId) {
        return emitterConnections.getOrDefault(channel, Map.of()).get(emitterId);
    }

    public int count(String channel) {
        return emitters.getOrDefault(channel, Map.of()).size();
    }
}
