package com.star.wishhourbatch.moderation.service;

import com.star.wishhourbatch.moderation.client.ModerationClient;
import com.star.wishhourbatch.moderation.dto.*;
import com.star.wishhourbatch.moderation.entity.ModerationResult;
import com.star.wishhourbatch.moderation.repository.ModerationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ModerationServiceImpl implements ModerationService {
    private final ModerationClient moderationClient;
    private final ModerationRepository moderationRepository;

    @Override
    public ModerationResponse   score(String text, Double threshold, Long wishId) {
        ModerationResponse response = moderationClient.score(new ModerationRequest(text, threshold));

        ModerationResult res = ModerationResult.builder()
                .wishId(wishId)
                .score(response.score())
                .build();

        moderationRepository.save(res);

        return Objects.requireNonNull(response, "Moderation score response is null");
    }

    @Override
    @Transactional
    public ModerationBatchResponse scoreBatch(List<String> texts, Double threshold, List<Long> wishIds) {
        ModerationBatchResponse response =
                moderationClient.scoreBatch(new ModerationBatchRequest(texts, threshold));

        Objects.requireNonNull(response, "Moderation batch response is null");

        List<ModerationResultItem> items = response.results();
        if (items == null || items.isEmpty()) return response;

        int size = Math.min(items.size(), wishIds == null ? 0 : wishIds.size());
        List<ModerationResult> entities = new ArrayList<>(size);

        for (int i = 0; i < size; i++) {
            Long wishId = wishIds.get(i);
            if (wishId == null) continue;

            ModerationResultItem item = items.get(i);
            entities.add(
                    ModerationResult.builder()
                            .wishId(wishId)
                            .score(item.score())
                            .build()
            );
        }

        if (!entities.isEmpty()) {
            moderationRepository.saveAll(entities);
        }

        return response;
    }
}
