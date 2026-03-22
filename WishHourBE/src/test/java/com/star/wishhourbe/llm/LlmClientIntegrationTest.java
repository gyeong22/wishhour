package com.star.wishhourbe.llm;

import com.star.wishhourbe.common.ai.llm.client.LlmClient;
import com.star.wishhourbe.common.ai.llm.dto.LlmMessage;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("dev")
@Slf4j
class LlmClientIntegrationTest {

    @Autowired
    private LlmClient llmClient;

//    @Test
//    void chat_calls_gms_and_returns_content() {
//        List<LlmMessage> messages = List.of(
//                new LlmMessage("developer", "Answer in Korean"),
//                new LlmMessage("user", "SAY HELLO TO THE EARTH")
//        );
//
//        String result = llmClient.chat(messages, "gpt-5-nano");
//
//        assertThat(result).isNotBlank();
//        log.info("llm result={}", result);
//    }

    @Test
    void chat_keyword_extraction_prompt_returns_json_like_content() {
        List<LlmMessage> messages = List.of(
                new LlmMessage(
                        "developer",
                        "Extract core keywords from a Korean wish sentence. " +
                                "Output JSON only with schema: {\"keywords\":[\"...\"]}. " +
                                "Return 1 to 3 keywords. Remove duplicates and stopwords."
                ),
                new LlmMessage("user", "시험에 통과하고 토익 999점 맞아서 취업하고싶어."),
                new LlmMessage("assistant", "{\"keywords\":[\"시험\",\"토익 990\",\"취직\"]}")
        );

        String result = llmClient.chat(messages, "gpt-5-nano");

        assertThat(result).isNotBlank();
        assertThat(result).contains("keywords");
        log.info("keyword extraction llm result={}", result);
    }
}
