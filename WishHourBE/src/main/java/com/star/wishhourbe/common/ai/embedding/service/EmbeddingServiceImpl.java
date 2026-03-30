package com.star.wishhourbe.common.ai.embedding.service;

import com.star.wishhourbe.common.ai.embedding.client.EmbeddingClient;
import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;
import com.star.wishhourbe.common.util.ContentHashUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmbeddingServiceImpl implements EmbeddingService {

    private final ContentHashUtil hashUtil;
    private final EmbeddingClient embeddingClient;

    @Override
    public EmbeddingResult embed(String text) {
        String contentHash = hashUtil.hash(text);
        EmbeddingResult clientResult = embeddingClient.embed(text);

        return new EmbeddingResult(
                clientResult.embedding(),
                clientResult.embeddingModel(),
                contentHash
        );
    }

    @Override
    public List<EmbeddingResult> embedAll(List<String> texts) {
        if (texts == null || texts.isEmpty()) return List.of();

        List<EmbeddingResult> clientResults = embeddingClient.embedAll(texts);
        List<EmbeddingResult> results = new ArrayList<>(clientResults.size());

        for (int i = 0; i < clientResults.size(); i++) {
            EmbeddingResult r = clientResults.get(i);
            String hash = hashUtil.hash(texts.get(i));
            results.add(new EmbeddingResult(r.embedding(), r.embeddingModel(), hash));
        }

        return results;    }
}
