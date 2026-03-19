package com.star.wishhourbe.moderation.dto;

public record ModerationResult(
        String text,
        Double score,
        Double threshold,
        Boolean is_abusive) {
}
