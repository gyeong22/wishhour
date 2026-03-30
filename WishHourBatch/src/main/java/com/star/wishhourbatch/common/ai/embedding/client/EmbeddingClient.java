package com.star.wishhourbatch.common.ai.embedding.client;

import com.star.wishhourbatch.common.ai.embedding.dto.EmbeddingResult;

public interface EmbeddingClient {
    EmbeddingResult embed(String text);
}
