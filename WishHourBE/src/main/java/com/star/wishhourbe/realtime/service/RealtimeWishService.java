package com.star.wishhourbe.realtime.service;

import com.star.wishhourbe.realtime.dto.ParticipantCountEventResponse;
import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.presence.PresenceService;
import com.star.wishhourbe.realtime.sse.EmitterManager;
import com.star.wishhourbe.wish.dto.RealtimeWishDto;
import com.star.wishhourbe.wish.service.WishService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.net.InetAddress;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class RealtimeWishService {
    private static final String GLOBAL_CHANNEL = "global";

    private final EmitterManager emitterManager;
    private final PresenceService presenceService;
    private final WishService wishService;
    // TODO 영진: 임시 구현이라 서버 전역 상태. Kafka 기반 consumer로 전환 후 다시 확인
    private final AtomicInteger realtimeIndex = new AtomicInteger(0);

    private String instanceId;

    @PostConstruct
    void initInstanceId() {
        String hostName;
        try {
            hostName = InetAddress.getLocalHost().getHostName();
        } catch (Exception e) {
            hostName = "unknown-host";
        }
        instanceId = hostName + ":" + UUID.randomUUID();
    }

    @Value("${server.port}")
    private String serverPort;

    public SseEmitter connect(String channel, String clientId) {
        log.info("SSE connect requested - channel={}, clientId={}", channel, clientId);

        SseEmitter emitter = new SseEmitter(60L * 60 * 1000);

        log.info("SSE connected on instance={}, port={}, emitterId will be assigned",
                instanceId, serverPort);
        log.info("Kafka event consumed on instance={}, port={}", instanceId, serverPort);

        String emitterId = UUID.randomUUID().toString();
        String connectionId = presenceService.register(instanceId, channel, clientId, emitterId);

        emitterManager.add(channel, emitterId, connectionId, emitter);

        emitter.onCompletion(() -> disconnect(channel, emitterId));
        emitter.onTimeout(() -> disconnect(channel, emitterId));
        emitter.onError((e) -> disconnect(channel, emitterId));

        try {
            emitter.send(SseEmitter.event()
                    .name("connect")
                    .data("connected"));
            sendParticipantCount(channel, emitterId, emitter);
        } catch (Exception e) {
            disconnect(channel, emitterId);
        }

        broadcastParticipantCount();


        return emitter;
    }

    @Scheduled(fixedRate = 15000)
    public void sendHeartbeat() {
        String channel = GLOBAL_CHANNEL;
        Map<String, SseEmitter> emitters = emitterManager.getEmitters(channel);

        for (Map.Entry<String, SseEmitter> entry : emitters.entrySet()) {
            String emitterId = entry.getKey();
            SseEmitter emitter = entry.getValue();

            try {
                emitter.send(SseEmitter.event()
                        .name("heartbeat")
                        .data("ping"));
                String connectionId = emitterManager.getConnectionId(channel, emitterId);
                if (connectionId != null) {
                    presenceService.refresh(connectionId);
                }
            } catch (Exception e) {
                logSseSendFailure("heartbeat", channel, emitterId, e);
                disconnect(channel, emitterId);
                try {
                    emitter.complete();
                } catch (Exception ignored) {
                }
            }
        }
    }

    @Scheduled(fixedRate = 5000)
    public void broadcastParticipantCount() {
        String channel = GLOBAL_CHANNEL;
        Map<String, SseEmitter> emitters = emitterManager.getEmitters(channel);
        for (Map.Entry<String, SseEmitter> entry : emitters.entrySet()) {
            String emitterId = entry.getKey();
            SseEmitter emitter = entry.getValue();
            sendParticipantCount(channel, emitterId, emitter);
        }
    }

    public void broadcast(String channel, RealtimeWishEventResponse event) {
        Map<String, SseEmitter> emitters = emitterManager.getEmitters(channel);
        long startedAt = System.nanoTime();
        int successCount = 0;
        int failCount = 0;

        for (Map.Entry<String, SseEmitter> entry : emitters.entrySet()) {
            String emitterId = entry.getKey();
            SseEmitter emitter = entry.getValue();

            try {
                emitter.send(SseEmitter.event()
                        .name("wish-created")
                        .data(event));
                successCount++;
            } catch (Exception e) {
                disconnect(channel, emitterId);
                logSseSendFailure("wish-created", channel, emitterId, e);
                failCount++;
                try {
                    emitter.complete();
                } catch (Exception ignored) {
                }
            }
        }
        long durationMs = (System.nanoTime() - startedAt) / 1_000_000;
        log.info(
                "===***=== SSE_BROADCAST wishId={} channel={} fanout={} successCount={} failCount={} durationMs={} ===***===",
                event.wishId(),
                channel,
                emitters.size(),
                successCount,
                failCount,
                durationMs
        );
    }

//    // TODO 영진: 임시 구현이라 서버 전역 상태. Kafka 기반 consumer로 전환 후 다시 확인
//    // TODO 영진: Kafka 기반 실시간 송출로 전환되어 polling 방식 비활성화
//    @Scheduled(fixedRate = 3000)
//    public void sendRealtimeWish() {
//        Map<String, SseEmitter> emitters = emitterManager.getEmitters("global");
//
//        if (emitters.isEmpty()) {
//            return;
//        }
//
//        List<RealtimeWishDto> wishes = wishService.getRealtimeWishes(10);
//
//        if (wishes.isEmpty()) {
//            return;
//        }
//
//        int index = Math.floorMod(realtimeIndex.getAndIncrement(), wishes.size());
//        RealtimeWishDto wish = wishes.get(index);
//
//        RealtimeWishEventResponse event = new RealtimeWishEventResponse(
//                wish.getWishId(),
//                wish.getNickname(),
//                wish.getContent(),
//                wish.getCountryCode(),
//                wish.getCreatedAt()
//        );
//
//        broadcast("global", event);
//    }

    private void disconnect(String channel, String emitterId) {
        String connectionId = emitterManager.remove(channel, emitterId);
        if (connectionId == null) {
            return;
        }
        presenceService.unregister(channel, connectionId);
        broadcastParticipantCount();
    }

    private void sendParticipantCount(String channel, String emitterId, SseEmitter emitter) {
        long activeCount = presenceService.countActive(channel);
        ParticipantCountEventResponse payload = new ParticipantCountEventResponse(
                channel,
                activeCount,
                Instant.now()
        );
        try {
            emitter.send(SseEmitter.event()
                    .name("participant-count")
                    .data(payload));
        } catch (Exception e) {
            logSseSendFailure("participant-count", channel, emitterId, e);
            disconnect(channel, emitterId);
            try {
                emitter.complete();
            } catch (Exception ignored) {
            }
        }
    }

    private void logSseSendFailure(String eventName, String channel, String emitterId, Exception e) {
        if (isClientAbortException(e)) {
            log.debug("SSE client closed connection. event={}, channel={}, emitterId={}", eventName, channel, emitterId);
            return;
        }
        log.warn("SSE send failed. event={}, channel={}, emitterId={}", eventName, channel, emitterId, e);
    }

    private boolean isClientAbortException(Throwable throwable) {
        Throwable current = throwable;
        while (current != null) {
            if (current instanceof IOException && current.getMessage() != null) {
                String message = current.getMessage().toLowerCase();
                if (message.contains("broken pipe")
                        || message.contains("connection reset")
                        || message.contains("software caused connection abort")
                        || current.getMessage().contains("호스트 시스템의 소프트웨어에 의해 중단")) {
                    return true;
                }
            }
            current = current.getCause();
        }
        return false;
    }
}
