package com.star.wishhourbatch.keyword.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbatch.common.ai.llm.client.LlmClient;
import com.star.wishhourbatch.common.ai.llm.dto.LlmMessage;
import com.star.wishhourbatch.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbatch.keyword.dto.KeywordExtractionResult;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class KeywordExtractionServiceImpl implements KeywordExtractionService {

    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    @Value("${gms.llm.model:gpt-5-nano}")
    private String llmModel;

    @Override
    public KeywordExtractionResult extract(KeywordExtractionRequest request) {
        List<LlmMessage> messages = new ArrayList<>();

        messages.add(new LlmMessage(
                "developer",
                "Extract core keywords from a Korean wish sentence. " +
                        "Output JSON only with schema: {\"keywords\":[\"...\"]}. " +
                        "Return 1 to 3 keywords. Remove duplicates and stopwords."
        ));

        messages.add(new LlmMessage("user", "시험 통과하고 토익 990점 맞아서 취업하고싶다"));
        messages.add(new LlmMessage("assistant", "{\"keywords\":[\"통과\",\"토익 990\",\"취업\"]}"));

        messages.add(new LlmMessage("user", "하루에 10시간씩 잘 수 있으면 좋겠어 다들 잠을 많이 자라고"));
        messages.add(new LlmMessage("assistant", "{\"keywords\":[\"잠\",\"10시간 수면\"]}"));

        messages.add(new LlmMessage("user", "이번에는 키움이 너무너무 잘해서 한 경기에 홈런을 10개 치면 좋겠어. 제발 정신 차리고 똑바로 해라"));
        messages.add(new LlmMessage("assistant", "{\"keywords\":[\"키움\",\"홈런\",\"정신 차리기\"]}"));

        messages.add(new LlmMessage("user", "키워드 좀 한 번에 잘 뽑히면 좋겠다... 제발제발 나 이거 그만하고싶어 한 번에 돼라 좀 오류좀 안나게 하라고"));
        messages.add(new LlmMessage("assistant", "{\"keywords\":[\"키워드\",\"한 번에\",\"성공\"]}"));

        messages.add(new LlmMessage("user", request.content()));

        String llmContent = llmClient.chat(messages, llmModel);
        List<String> keywords = parseKeywords(llmContent);

        return new KeywordExtractionResult(keywords, llmContent);
    }

    private List<String> parseKeywords(String content) {
        try {
            JsonNode root = objectMapper.readTree(content);
            JsonNode arr = root.path("keywords");
            if (!arr.isArray() || arr.isEmpty()) {
                throw new IllegalStateException("keywords array is missing");
            }

            List<String> result = new ArrayList<>();
            for (JsonNode n : arr) {
                String k = n.asText(null);
                if (k != null && !k.isBlank()) result.add(k.trim());
            }
            if (result.isEmpty()) throw new IllegalStateException("keywords array is empty");
            return result;
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("LLM response is not valid JSON: " + content, e);
        }
    }
}
