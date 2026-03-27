package com.star.wishhourbatch.moderation.dto;

public record ModerationRequest(
        String text,
        Double threshold
) {
}
