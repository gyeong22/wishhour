package com.star.wishhourbatch.moderation.client;

import com.star.wishhourbatch.moderation.dto.ModerationBatchRequest;
import com.star.wishhourbatch.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbatch.moderation.dto.ModerationRequest;
import com.star.wishhourbatch.moderation.dto.ModerationResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class ModerationClient {
    private final RestTemplate restTemplate;

    public ModerationClient(@Qualifier("moderationRestTemplate") RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @Value("${ml.scoring.url}")
    private String scoreUrl;
    @Value("${ml.scoring.batch-url}")
    private String batchScoreUrl;

    public ModerationResponse score(ModerationRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<ModerationRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<ModerationResponse> response =
                restTemplate.postForEntity(scoreUrl, entity, ModerationResponse.class);

        return response.getBody();
    }

    public ModerationBatchResponse scoreBatch(ModerationBatchRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<ModerationBatchRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<ModerationBatchResponse> response =
                restTemplate.postForEntity(batchScoreUrl, entity, ModerationBatchResponse.class);

        return response.getBody();
    }

}
