package com.star.wishhourbe.moderation.service;

import com.star.wishhourbe.moderation.client.ModerationClient;
import com.star.wishhourbe.moderation.dto.ModerationBatchRequest;
import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationRequest;
import com.star.wishhourbe.moderation.dto.ModerationResponse;
import com.star.wishhourbe.moderation.dto.ModerationResultItem;
import com.star.wishhourbe.moderation.entity.ModerationResult;
import com.star.wishhourbe.moderation.repository.ModerationRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("ModerationServiceImpl")
class ModerationServiceImplTest {

    @Mock
    private ModerationClient moderationClient;

    @Mock
    private ModerationRepository moderationRepository;

    @InjectMocks
    private ModerationServiceImpl moderationService;

    @Test
    void score_single_success() {
        ModerationResponse expected = new ModerationResponse("text", 0.9123, 0.5, true);
        when(moderationClient.score(eq(new ModerationRequest("text", 0.5)))).thenReturn(expected);

        ModerationResponse result = moderationService.score("text", 0.5, 1L);

        assertThat(result).isEqualTo(expected);
        verify(moderationClient).score(eq(new ModerationRequest("text", 0.5)));
        verify(moderationRepository).save(org.mockito.ArgumentMatchers.any(ModerationResult.class));
    }

    @Test
    void score_batch_success_and_save_all() {
        ModerationBatchResponse expected = new ModerationBatchResponse(
                2,
                List.of(
                        new ModerationResultItem("safe", 0.1000, 0.5, false),
                        new ModerationResultItem("abusive", 0.8000, 0.5, true)
                )
        );
        when(moderationClient.scoreBatch(eq(new ModerationBatchRequest(
                List.of("safe", "abusive"), 0.5
        )))).thenReturn(expected);

        ModerationBatchResponse result =
                moderationService.scoreBatch(List.of("safe", "abusive"), 0.5, List.of(1L, 2L));

        assertThat(result).isEqualTo(expected);
        verify(moderationClient).scoreBatch(eq(new ModerationBatchRequest(
                List.of("safe", "abusive"), 0.5
        )));

        ArgumentCaptor<List<ModerationResult>> captor = ArgumentCaptor.forClass(List.class);
        verify(moderationRepository).saveAll(captor.capture());

        List<ModerationResult> saved = captor.getValue();
        assertThat(saved).hasSize(2);
        assertThat(ReflectionTestUtils.getField(saved.get(0), "wishId")).isEqualTo(1L);
        assertThat(ReflectionTestUtils.getField(saved.get(0), "score")).isEqualTo(0.1000);
        assertThat(ReflectionTestUtils.getField(saved.get(1), "wishId")).isEqualTo(2L);
        assertThat(ReflectionTestUtils.getField(saved.get(1), "score")).isEqualTo(0.8000);
    }
}
