package com.star.wishhourbe.moderation.service;

import com.star.wishhourbe.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbe.moderation.dto.ModerationResult;

import java.util.List;

public interface ModerationService {
    ModerationResult score(String text, Double threshold);
    ModerationBatchResponse scoreBatch(List<String> texts, Double threshold);
}
