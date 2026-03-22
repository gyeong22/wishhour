package com.star.wishhourbe.realtime.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.outbox.dto.WishCreatedEvent;
import com.star.wishhourbe.realtime.dto.RealtimeWishEventResponse;
import com.star.wishhourbe.realtime.service.RealtimeWishService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class RealtimeWishCreatedConsumer {

    private final ObjectMapper objectMapper;
    private final RealtimeWishService realtimeWishService;
    private static final String GLOBAL_CHANNEL = "global";

    @KafkaListener(
            topics = "${app.outbox.wish-created-topic}",
            groupId = "${app.realtime.consumer-group}"
    )
    public void consume(String payload, Acknowledgment acknowledgment) throws Exception {
        try {
            WishCreatedEvent event = objectMapper.readValue(payload, WishCreatedEvent.class);
            log.info("Received wish.created.v1 event. wishId={}", event.wishId());

            RealtimeWishEventResponse response = new RealtimeWishEventResponse(
                    event.wishId(),
                    event.nickname(),
                    event.content(),
                    event.country()
            );
            realtimeWishService.broadcast(GLOBAL_CHANNEL, response);
            acknowledgment.acknowledge();


        } catch (Exception e) {
            log.error("Wish created payload parse/send failed. payload={}", payload, e);
            throw e;
        }
    }

}
