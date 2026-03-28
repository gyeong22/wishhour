package com.star.wishhourbe.analysis.counting.service;

import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalCreateRequest;
import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalResponse;
import com.star.wishhourbe.analysis.counting.dto.TargetKeywordTotalUpdateRequest;
import com.star.wishhourbe.analysis.counting.entity.TargetKeywordTotal;
import com.star.wishhourbe.analysis.counting.repository.TargetKeywordTotalRepository;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.keyword.entity.Keyword;
import com.star.wishhourbe.keyword.repository.KeywordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TargetKeywordTotalService {

    private final TargetKeywordTotalRepository targetKeywordTotalRepository;
    private final KeywordRepository keywordRepository;

    @Transactional
    public TargetKeywordTotalResponse create(TargetKeywordTotalCreateRequest request) {
        TargetKeywordTotal entity = targetKeywordTotalRepository
                .findByTargetIdAndKeywordId(request.getTargetId(), request.getKeywordId())
                .orElseGet(() -> TargetKeywordTotal.builder()
                        .targetId(request.getTargetId())
                        .keywordId(request.getKeywordId())
                        .totalCount(0L)
                        .build());

        entity.incrementTotalCount(request.getTotalCount());
        return TargetKeywordTotalResponse.from(targetKeywordTotalRepository.save(entity));
    }

    public TargetKeywordTotalResponse get(Long targetId, Long keywordId) {
        return TargetKeywordTotalResponse.from(findOrThrow(targetId, keywordId));
    }

    public List<TargetKeywordTotalResponse> listByTarget(Long targetId, Integer limit) {
        int normalizedLimit = limit == null ? 20 : Math.max(1, Math.min(limit, 100));
        List<TargetKeywordTotal> rows = targetKeywordTotalRepository
                .findByTargetIdOrderByTotalCountDescKeywordIdAsc(targetId, PageRequest.of(0, normalizedLimit));

        Set<Long> keywordIds = rows.stream()
                .map(TargetKeywordTotal::getKeywordId)
                .collect(Collectors.toSet());

        Map<Long, String> keywordNameMap = keywordRepository.findAllById(keywordIds)
                .stream()
                .collect(Collectors.toMap(Keyword::getId, Keyword::getKeyword));

        return rows.stream()
                .map(row -> TargetKeywordTotalResponse.from(
                        row,
                        keywordNameMap.getOrDefault(row.getKeywordId(), "키워드 " + row.getKeywordId())
                ))
                .toList();
    }

    @Transactional
    public TargetKeywordTotalResponse update(Long targetId, Long keywordId, TargetKeywordTotalUpdateRequest request) {
        TargetKeywordTotal entity = findOrThrow(targetId, keywordId);
        entity.updateTotalCount(request.getTotalCount());
        return TargetKeywordTotalResponse.from(entity);
    }

    @Transactional
    public void delete(Long targetId, Long keywordId) {
        TargetKeywordTotal entity = findOrThrow(targetId, keywordId);
        targetKeywordTotalRepository.delete(entity);
    }

    private TargetKeywordTotal findOrThrow(Long targetId, Long keywordId) {
        return targetKeywordTotalRepository.findByTargetIdAndKeywordId(targetId, keywordId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }
}
