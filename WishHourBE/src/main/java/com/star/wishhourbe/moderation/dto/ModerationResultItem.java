package com.star.wishhourbe.moderation.dto;

public record ModerationResultItem(
        String text,
        Double score,
        Double threshold,
        Boolean is_abusive) {

}
