package com.star.wishhourbe.common.ai.llm.client;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.star.wishhourbe.common.ai.llm.dto.LlmResult;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Component
public class LlmClientImpl implements LlmClient {

    @Qualifier("gmsRestTemplate")
    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;

    @Value("${gms.base-url}")
    private String baseUrl;

    private final String modelName = "gpt-5-nano";

    public LlmClientImpl(
            @Qualifier("gmsRestTemplate") RestTemplate gmsRestTemplate,
            ObjectMapper objectMapper
    ) {
        this.gmsRestTemplate = gmsRestTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public LlmResult callLlm(String text) {
        ObjectNode payload = objectMapper.createObjectNode();
        payload.put("model", modelName);

        ArrayNode messages = payload.putArray("messages");

        // System instruction + output schema rule
        addMessage(messages, "developer",
                "Extract core keywords from a Korean wish sentence." +
                        "Output JSON only with schema: {\"keywords\":[\"...\"]}. " +
                        "Return 1 to 3 keywords. Remove duplicates and stopwords.");

        // Few-shot
        addMessage(messages, "user", "시험 통과하고 토익 990점 맞아서 취업하고싶다");
        addMessage(messages, "assistant", "{\"keywords\":[\"통과\",\"토익 990\",\"취업\"]}");

        // Few-shot
        addMessage(messages, "user", "하루에 10시간씩 잘 수 있으면 좋겠어 다들 잠을 많이 자라고");
        addMessage(messages, "assistant", "{\"keywords\":[\"잠\",\"10시간 수면\"]}");

        addMessage(messages, "user", text);

        String endpoint = baseUrl.endsWith("/") ? baseUrl + "chat/completions" : baseUrl + "/chat/completions";

        HttpEntity<JsonNode> entity = new HttpEntity<>(payload);
        ResponseEntity<String> response = gmsRestTemplate.postForEntity(endpoint, entity, String.class);

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new IllegalStateException("LLM API failed. status=" + response.getStatusCode());
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(response.getBody());
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

        String model = root.path("model").asText(modelName);
        String content = root.path("choices").path(0).path("message").path("content").asText();

        if (content == null || content.isBlank()) {
            throw new IllegalStateException("LLM response content is empty");
        }

        List<String> keywords = extractKeywords(content);
        return new LlmResult(model, keywords, response.getBody());
    }

    private void addMessage(ArrayNode messages, String role, String content) {
        ObjectNode msg = messages.addObject();
        msg.put("role", role);
        msg.put("content", content);
    }

    private List<String> extractKeywords(String content) {
        String cleaned = trimCodeFence(content);
        JsonNode parsed;
        try {
            parsed = objectMapper.readTree(cleaned);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("LLM response is not valid JSON: " + content, e);
        }

        JsonNode keywordsNode = parsed.path("keywords");
        if (!keywordsNode.isArray() || keywordsNode.isEmpty()) {
            throw new IllegalStateException("LLM response does not contain keywords array");
        }

        List<String> keywords = new ArrayList<>();
        for (JsonNode keywordNode : keywordsNode) {
            String keyword = keywordNode.asText(null);
            if (keyword != null && !keyword.isBlank()) {
                keywords.add(keyword.trim());
            }
        }

        if (keywords.isEmpty()) {
            throw new IllegalStateException("LLM keywords array is empty");
        }

        return keywords;
    }

    private String trimCodeFence(String content) {
        String trimmed = content.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline > -1 && lastFence > firstNewline) {
                return trimmed.substring(firstNewline + 1, lastFence).trim();
            }
        }
        return trimmed;
    }
}
