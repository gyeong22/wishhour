package com.star.wishhourbatch.moderation.dto;

public record ModerationResultItem(
        String text,
        Double score,
        Double threshold,
        Boolean is_abusive) {

}
