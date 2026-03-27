package com.star.wishhourbatch.moderation.service;


import com.star.wishhourbatch.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbatch.moderation.dto.ModerationResponse;

import java.util.List;

public interface ModerationService {
    ModerationResponse score(String text, Double threshold, Long wishId);
    ModerationBatchResponse scoreBatch(List<String> texts, Double threshold, List<Long> wishIds);
}
