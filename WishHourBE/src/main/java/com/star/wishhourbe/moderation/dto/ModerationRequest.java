package com.star.wishhourbe.moderation.dto;

public record ModerationRequest(
        String text,
        Double threshold
) {
}
