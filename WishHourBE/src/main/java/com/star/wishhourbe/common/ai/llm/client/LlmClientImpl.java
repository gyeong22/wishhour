package com.star.wishhourbe.common.ai.llm.client;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.star.wishhourbe.common.ai.llm.dto.LlmMessage;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Component
public class LlmClientImpl implements LlmClient {

    @Qualifier("gmsRestTemplate")
    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;

    @Value("${gms.base-url}")
    private String baseUrl;

    @Value("${gms.llm.model:gpt-5-nano}")
    private String defaultModel;

    public LlmClientImpl(
            @Qualifier("gmsRestTemplate") RestTemplate gmsRestTemplate,
            ObjectMapper objectMapper
    ) {
        this.gmsRestTemplate = gmsRestTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public String chat(List<LlmMessage> messages, String model) {
        if (messages == null || messages.isEmpty()) {
            throw new IllegalArgumentException("messages must not be empty");
        }

        String resolvedModel = (model == null || model.isBlank()) ? defaultModel : model;

        ObjectNode payload = objectMapper.createObjectNode();
        payload.put("model", resolvedModel);

        ArrayNode messagesNode = payload.putArray("messages");
        for (LlmMessage message : messages) {
            ObjectNode msg = messagesNode.addObject();
            msg.put("role", message.role());
            msg.put("content", message.content());
        }

        String endpoint = baseUrl.endsWith("/") ? baseUrl + "chat/completions" : baseUrl + "/chat/completions";
        HttpEntity<JsonNode> entity = new HttpEntity<>(payload);
        ResponseEntity<String> response = gmsRestTemplate.postForEntity(endpoint, entity, String.class);

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new IllegalStateException("LLM API failed. status=" + response.getStatusCode());
        }

        try {
            JsonNode root = objectMapper.readTree(response.getBody());
            String content = root.path("choices").path(0).path("message").path("content").asText();
            if (content == null || content.isBlank()) {
                throw new IllegalStateException("LLM response content is empty");
            }
            return content;
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }
}
