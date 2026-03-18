package com.star.wishhourbe.embedding;

import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;
import com.star.wishhourbe.common.ai.embedding.service.EmbeddingService;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.security.NoSuchAlgorithmException;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("dev")
@Slf4j
class EmbeddingServiceIntegrationTest {

    @Autowired
    private EmbeddingService embeddingService;

    @Test
    void embed_calls_gms_and_returns_vector_model_hash() throws NoSuchAlgorithmException {
        String text = "임베딩을 테스트해봐요";

        EmbeddingResult result = embeddingService.embed(text);

        assertThat(result).isNotNull();
        assertThat(result.embedding()).isNotNull();
        assertThat(result.embedding().length).isGreaterThan(0);

        assertThat(result.embeddingModel()).isNotBlank();        // "text-embedding-3-small"
        assertThat(result.contentHash()).isNotBlank();  // sha256 해시 기대

        log.info("model=" + result.embeddingModel());
        log.info("hash=" + result.contentHash());
        log.info("dim=" + result.embedding().length);
        log.info("v0=" + result.embedding()[0]);
    }
}
