package com.star.wishhourbe.common.ai.embedding.client;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class EmbeddingClientImpl implements EmbeddingClient {

    @Qualifier("gmsRestTemplate")
    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;
    private final String modelName = "text-embedding-3-small";

    @Value("${gms.base-url}")
    private String baseUrl;

    public EmbeddingClientImpl(
            @Qualifier("gmsRestTemplate") RestTemplate gmsRestTemplate,
            ObjectMapper objectMapper
    ) {
        this.gmsRestTemplate = gmsRestTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public EmbeddingResult embed(String text) {
        var payload = objectMapper.createObjectNode();
        payload.put("model", modelName);
        payload.put("input", text);

        String endpoint = baseUrl.endsWith("/") ? baseUrl + "embeddings" : baseUrl + "/embeddings";

        HttpEntity<JsonNode> entity = new HttpEntity<>(payload);
        ResponseEntity<String> response =
                gmsRestTemplate.postForEntity(endpoint, entity, String.class);

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new IllegalStateException("Embedding API failed. status=" + response.getStatusCode());
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(response.getBody());
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

        String model = root.path("model").asText(modelName);
        JsonNode embNode = root.path("data").get(0).path("embedding");

        float[] vector = new float[embNode.size()];
        for (int i = 0; i < embNode.size(); i++) {
            vector[i] = (float) embNode.get(i).asDouble();
        }

        return new EmbeddingResult(vector, model, null);
    }
}
