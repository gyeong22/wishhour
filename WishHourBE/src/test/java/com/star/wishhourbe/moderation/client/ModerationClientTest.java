package com.star.wishhourbe.moderation.client;

import com.star.wishhourbe.moderation.dto.ModerationBatchRequest;
import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationRequest;
import com.star.wishhourbe.moderation.dto.ModerationResult;
import com.star.wishhourbe.moderation.dto.ModerationResultItem;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("ModerationClient")
class ModerationClientTest {

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private ModerationClient moderationClient;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(moderationClient, "scoreUrl", "http://localhost:5000/moderate/predict");
        ReflectionTestUtils.setField(moderationClient, "batchScoreUrl", "http://localhost:5000/moderate/predict/batch");
    }

    @Test
    void score_single_success() {
        ModerationRequest request = new ModerationRequest("욕설 검사", 0.5);
        ModerationResult expected = new ModerationResult("욕설 검사", 0.7123, 0.5, true);
        when(restTemplate.postForEntity(
                eq("http://localhost:5000/moderate/predict"),
                org.mockito.ArgumentMatchers.any(HttpEntity.class),
                eq(ModerationResult.class)
        )).thenReturn(new org.springframework.http.ResponseEntity<>(expected, org.springframework.http.HttpStatus.OK));

        ModerationResult result = moderationClient.score(request);

        assertThat(result).isEqualTo(expected);

        ArgumentCaptor<HttpEntity<ModerationRequest>> captor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).postForEntity(eq("http://localhost:5000/moderate/predict"), captor.capture(), eq(ModerationResult.class));
        assertThat(captor.getValue().getBody()).isEqualTo(request);
    }

    @Test
    void score_batch_success() {
        ModerationBatchRequest request = new ModerationBatchRequest(List.of("문장1", "문장2"), 0.4);
        ModerationBatchResponse expected = new ModerationBatchResponse(
                2,
                List.of(
                        new ModerationResultItem("문장1", 0.1010, 0.4, false),
                        new ModerationResultItem("문장2", 0.8001, 0.4, true)
                )
        );
        when(restTemplate.postForEntity(
                eq("http://localhost:5000/moderate/predict/batch"),
                org.mockito.ArgumentMatchers.any(HttpEntity.class),
                eq(ModerationBatchResponse.class)
        )).thenReturn(new org.springframework.http.ResponseEntity<>(expected, org.springframework.http.HttpStatus.OK));

        ModerationBatchResponse result = moderationClient.scoreBatch(request);

        assertThat(result).isEqualTo(expected);

        ArgumentCaptor<HttpEntity<ModerationBatchRequest>> captor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).postForEntity(eq("http://localhost:5000/moderate/predict/batch"), captor.capture(), eq(ModerationBatchResponse.class));
        assertThat(captor.getValue().getBody()).isEqualTo(request);
    }
}
