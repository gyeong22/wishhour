package com.star.wishhourbe.outbox.dto;

public record WishCreatedEvent(Long wishId, String nickname, String content, String country) {
}
