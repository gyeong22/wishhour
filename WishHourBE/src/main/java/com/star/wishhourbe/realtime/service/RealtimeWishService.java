package com.star.wishhourbe.realtime.service;

import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.sse.EmitterManager;
import com.star.wishhourbe.wish.dto.RealtimeWishDto;
import com.star.wishhourbe.wish.service.WishService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class RealtimeWishService {
    private final EmitterManager emitterManager;
    private final WishService wishService;
    // TODO 영은: 임시 구현이라 서버 전역 상태. Kafka 기반 consumer로 전환시 다시 확인
    private final AtomicInteger realtimeIndex = new AtomicInteger(0);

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
                log.warn("SSE send failed. channel={}, emitterId={}", channel, emitterId, e);
                try {
                    emitter.complete();
                } catch (Exception ignored) {

                }
            }
        }
    }

//    // TODO 영은: 임시 구현이라 서버 전역 상태. Kafka 기반 consumer로 전환시 다시 확인
//    // TODO 영은: Kafka 기반 실시간 송출로 전환되어 polling 방식 비활성화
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

}
