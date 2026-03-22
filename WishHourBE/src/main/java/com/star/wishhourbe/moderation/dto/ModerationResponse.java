package com.star.wishhourbe.moderation.dto;

public record ModerationResponse(
        String text,
        Double score,
        Double threshold,
        Boolean is_abusive) {
}
