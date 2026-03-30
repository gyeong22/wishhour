package com.star.wishhourbatch.common.ai.embedding.dto;

public record EmbeddingResult(
        float[] embedding,
        String embeddingModel
) {
}
