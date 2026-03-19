package com.star.wishhourbe.common.ai.embedding.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;
import com.star.wishhourbe.common.util.ContentHashUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Slf4j
@Service
public class EmbeddingServiceImpl implements EmbeddingService {

    private final ContentHashUtil hashUtil;
    @Qualifier("gmsRestTemplate")
    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;

    // 모델 이름
    private final String modelName = "text-embedding-3-small";

    @Value("${gms.base-url}")
    private String baseUrl;

    public EmbeddingServiceImpl(ContentHashUtil hashUtil, @Qualifier("gmsRestTemplate") RestTemplate gmsRestTemplate, ObjectMapper objectMapper) {
        this.hashUtil = hashUtil;
        this.gmsRestTemplate = gmsRestTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public EmbeddingResult embed(String text) {
        // 1. 해시 만들기
        String  contentHash = hashUtil.hash(text);

        // 2. gms로 임베딩하기
        // 3. result에 담아서 보내기
        return callGmsEmbedding(text, contentHash);
    }

    private EmbeddingResult callGmsEmbedding(String text, String contentHash) {
        // 1. 요청 내용 만들기
        var payload = objectMapper.createObjectNode();
        payload.put("model", modelName);
        payload.put("input", text);

        String endpoint = baseUrl.endsWith("/") ? baseUrl + "embeddings" : baseUrl + "/embeddings";

        // 2. POST 보내기
        HttpEntity<JsonNode> entity = new HttpEntity<>(payload);

        ResponseEntity<String> response =
                gmsRestTemplate.postForEntity(endpoint, entity, String.class);

        // 3. 응답 제대로 왔는지 체크하기
        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new IllegalStateException("Embedding API failed. status=" + response.getStatusCode());
        }

        // 4. 필요한 부분만 꺼내기(모델 이름, 임베딩)
        JsonNode root = null;
        try {
            root = objectMapper.readTree(response.getBody());
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

        String model = root.path("model").asText(modelName);

        JsonNode dataNode = root.path("data");
        JsonNode embNode = dataNode.get(0).path("embedding");

        float[] vector = new float[embNode.size()];
        for (int i = 0; i < embNode.size(); i++) {
            vector[i] = (float) embNode.get(i).asDouble();
        }

        return new EmbeddingResult(vector, model, contentHash);

    }


    // 나중에 필요하면 구현하겠시미
    @Override
    public List<EmbeddingResult> embedAll(List<String> texts) {
        return List.of();
    }

}
