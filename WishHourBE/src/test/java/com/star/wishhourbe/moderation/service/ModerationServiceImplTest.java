package com.star.wishhourbe.moderation.service;

import com.star.wishhourbe.moderation.client.ModerationClient;
import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationRequest;
import com.star.wishhourbe.moderation.dto.ModerationResponse;
import com.star.wishhourbe.moderation.dto.ModerationResultItem;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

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

    @InjectMocks
    private ModerationServiceImpl moderationService;

    @Test
    void score_single_success() {
        ModerationResponse expected = new ModerationResponse("욕설 테스트", 0.9123, 0.5, true);
        when(moderationClient.score(eq(new ModerationRequest("욕설 테스트", 0.5)))).thenReturn(expected);

        ModerationResponse result = moderationService.score("욕설 테스트", 0.5, 1L);

        assertThat(result).isEqualTo(expected);
        verify(moderationClient).score(eq(new ModerationRequest("욕설 테스트", 0.5)));
    }

    @Test
    void score_batch_success() {
        ModerationBatchResponse expected = new ModerationBatchResponse(
                2,
                List.of(
                        new ModerationResultItem("첫 문장", 0.1000, 0.5, false),
                        new ModerationResultItem("둘째 문장", 0.8000, 0.5, true)
                )
        );
        when(moderationClient.scoreBatch(eq(new com.star.wishhourbe.moderation.dto.ModerationBatchRequest(
                List.of("첫 문장", "둘째 문장"), 0.5
        )))).thenReturn(expected);

        ModerationBatchResponse result = moderationService.scoreBatch(List.of("첫 문장", "둘째 문장"), 0.5, List.of(1L, 2L));

        assertThat(result).isEqualTo(expected);
        verify(moderationClient).scoreBatch(eq(new com.star.wishhourbe.moderation.dto.ModerationBatchRequest(
                List.of("첫 문장", "둘째 문장"), 0.5
        )));
    }
}
