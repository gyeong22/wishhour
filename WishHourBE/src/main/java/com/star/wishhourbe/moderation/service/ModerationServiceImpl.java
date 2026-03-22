package com.star.wishhourbe.moderation.service;

import com.star.wishhourbe.moderation.client.ModerationClient;
import com.star.wishhourbe.moderation.dto.ModerationBatchRequest;
import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationRequest;
import com.star.wishhourbe.moderation.dto.ModerationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ModerationServiceImpl implements ModerationService {
    private final ModerationClient moderationClient;

    @Override
    public ModerationResponse score(String text, Double threshold) {
        ModerationResponse response = moderationClient.score(new ModerationRequest(text, threshold));
        return Objects.requireNonNull(response, "Moderation score response is null");
    }

    @Override
    public ModerationBatchResponse scoreBatch(List<String> texts, Double threshold) {
        ModerationBatchResponse response = moderationClient.scoreBatch(new ModerationBatchRequest(texts, threshold));
        return Objects.requireNonNull(response, "Moderation batch response is null");
    }
}
