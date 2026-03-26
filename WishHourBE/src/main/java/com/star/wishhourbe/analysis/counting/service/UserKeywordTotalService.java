package com.star.wishhourbe.analysis.counting.service;

import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalCreateRequest;
import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalResponse;
import com.star.wishhourbe.analysis.counting.dto.UserKeywordTotalUpdateRequest;
import com.star.wishhourbe.analysis.counting.entity.UserKeywordTotal;
import com.star.wishhourbe.analysis.counting.repository.UserKeywordTotalRepository;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserKeywordTotalService {

    private final UserKeywordTotalRepository userKeywordTotalRepository;

    @Transactional
    public UserKeywordTotalResponse create(UserKeywordTotalCreateRequest request) {
        UserKeywordTotal entity = userKeywordTotalRepository
                .findByUserIdAndKeywordId(request.getUserId(), request.getKeywordId())
                .orElseGet(() -> UserKeywordTotal.builder()
                        .userId(request.getUserId())
                        .keywordId(request.getKeywordId())
                        .totalCount(0L)
                        .build());

        entity.incrementTotalCount(request.getTotalCount());
        return UserKeywordTotalResponse.from(userKeywordTotalRepository.save(entity));
    }

    public UserKeywordTotalResponse get(Long userId, Long keywordId) {
        return UserKeywordTotalResponse.from(findOrThrow(userId, keywordId));
    }

    public List<UserKeywordTotalResponse> listByUser(Long userId, Integer limit) {
        int normalizedLimit = limit == null ? 20 : Math.max(1, Math.min(limit, 100));

        return userKeywordTotalRepository
                .findByUserIdOrderByTotalCountDescKeywordIdAsc(userId, PageRequest.of(0, normalizedLimit))
                .stream()
                .map(UserKeywordTotalResponse::from)
                .toList();
    }

    @Transactional
    public UserKeywordTotalResponse update(Long userId, Long keywordId, UserKeywordTotalUpdateRequest request) {
        UserKeywordTotal entity = findOrThrow(userId, keywordId);
        entity.updateTotalCount(request.getTotalCount());
        return UserKeywordTotalResponse.from(entity);
    }

    @Transactional
    public void delete(Long userId, Long keywordId) {
        UserKeywordTotal entity = findOrThrow(userId, keywordId);
        userKeywordTotalRepository.delete(entity);
    }

    private UserKeywordTotal findOrThrow(Long userId, Long keywordId) {
        return userKeywordTotalRepository.findByUserIdAndKeywordId(userId, keywordId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }
}
