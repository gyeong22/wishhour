package com.star.wishhourbe.realtime.consumer;

import com.star.wishhourbe.outbox.dto.WishCreatedEvent;
import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.service.RealtimeWishService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class RealtimeWishCreatedConsumer {

    private final RealtimeWishService realtimeWishService;
    private static final String GLOBAL_CHANNEL = "global";

    @KafkaListener(
            topics = "${app.outbox.wish-created-topic}",
            groupId = "${app.realtime.consumer-group}"
    )
    public void consume(WishCreatedEvent event) {
        log.info("Received wish.created.v1 event. wishId={}", event.wishId());

        // TODO 영은: 이벤트 필드 확정 후 매핑
        RealtimeWishEventResponse response = new RealtimeWishEventResponse(
                event.wishId(),
                null, null,null,null
                );
        realtimeWishService.broadcast(GLOBAL_CHANNEL, response);
        }


}
