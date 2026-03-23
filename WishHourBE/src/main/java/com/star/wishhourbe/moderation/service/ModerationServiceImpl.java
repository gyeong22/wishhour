package com.star.wishhourbe.moderation.service;

import com.star.wishhourbe.moderation.client.ModerationClient;
import com.star.wishhourbe.moderation.dto.ModerationBatchRequest;
import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationRequest;
import com.star.wishhourbe.moderation.dto.ModerationResponse;
import com.star.wishhourbe.moderation.entity.ModerationResult;
import com.star.wishhourbe.moderation.repository.ModerationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ModerationServiceImpl implements ModerationService {
    private final ModerationClient moderationClient;
    private final ModerationRepository moderationRepository;

    @Override
    public ModerationResponse score(String text, Double threshold, Long wishId) {
        ModerationResponse response = moderationClient.score(new ModerationRequest(text, threshold));

        ModerationResult res = ModerationResult.builder()
                .wishId(wishId)
                .score(response.score())
                .build();

        moderationRepository.save(res);

        return Objects.requireNonNull(response, "Moderation score response is null");
    }

    @Override
    public ModerationBatchResponse scoreBatch(List<String> texts, Double threshold, List<Long> wishIds) {
        ModerationBatchResponse response = moderationClient.scoreBatch(new ModerationBatchRequest(texts, threshold));

        // TODO 배치 결과들 저장

        return Objects.requireNonNull(response, "Moderation batch response is null");
    }
}
