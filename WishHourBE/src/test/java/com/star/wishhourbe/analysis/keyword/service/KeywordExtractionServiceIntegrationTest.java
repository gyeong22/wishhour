package com.star.wishhourbe.analysis.keyword.service;

import com.star.wishhourbe.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbe.keyword.dto.KeywordExtractionResult;
import com.star.wishhourbe.keyword.service.KeywordExtractionService;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("dev")
@Slf4j
class KeywordExtractionServiceIntegrationTest {

    @Autowired
    private KeywordExtractionService keywordExtractionService;

    @Test
    void extract_calls_llm_and_returns_keywords() {
        String wishContent = "제발 한번에 성공하게 해주세요 제발제발 저 오류 안보고싶어요";

        KeywordExtractionResult result =
                keywordExtractionService.extract(new KeywordExtractionRequest(wishContent));

        assertThat(result).isNotNull();
        assertThat(result.keywords()).isNotNull();
        assertThat(result.keywords()).isNotEmpty();
        assertThat(result.rawLlmResponse()).isNotBlank();

        log.info("extracted keywords={}", result.keywords());
        log.info("raw llm response={}", result.rawLlmResponse());
    }
}
