package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import com.star.wishhourbe.target.entity.Target;
import com.star.wishhourbe.target.repository.TargetRepository;
import com.star.wishhourbe.wish.repository.WishRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TargetServiceImpl implements TargetService {

    private static final Set<String> ALLOWED_SEARCH_FIELDS = Set.of("name");
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("name");
    private static final Set<String> ALLOWED_SORT_TYPES = Set.of("ASC", "DESC");

    private final TargetRepository targetRepository;
    private final WishRepository wishRepository;

    @Override
    @Transactional
    public Long createTarget(TargetCreateRequest request) {
        String normalizedName = normalizeName(request.getName());

        Target target = Target.of(normalizedName);
        return targetRepository.save(target).getId();
    }

    @Override
    public TargetDetailResponse getTarget(Long targetId) {
        Target target = findTargetOrThrow(targetId);
        return TargetDetailResponse.from(target);
    }

    @Override
    public OffsetPageResponse<TargetDetailResponse> getTargetByName(String name, int page, int size) {
        if (name == null || name.isBlank()) {
            throw new CustomException(ErrorCode.INVALID_INPUT);
        }
        if (size < 1 || size > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }

        String normalizedName = normalizeName(name);
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Order.asc("id")));

        Page<Target> targetPage = targetRepository.findAllByName(normalizedName, pageable);
        return OffsetPageResponse.from(targetPage.map(TargetDetailResponse::from));
    }

    @Override
    @Transactional
    public TargetDetailResponse updateTarget(Long targetId, TargetUpdateRequest request) {
        Target target = findTargetOrThrow(targetId);
        String normalizedName = normalizeName(request.getName());

        if (!target.getName().equals(normalizedName)) {
            target.updateName(normalizedName);
        }

        return TargetDetailResponse.from(target);
    }

    @Override
    @Transactional
    public void deleteTarget(Long targetId) {
        Target target = findTargetOrThrow(targetId);

        if (wishRepository.existsByRecipientTargetId(targetId)) {
            throw new CustomException(ErrorCode.TARGET_IN_USE);
        }

        targetRepository.delete(target);
    }

    @Override
    public OffsetPageResponse<TargetDto> searchTargets(TargetSearchRequest request) {
        validate(request);

        Sort sort = "ASC".equalsIgnoreCase(request.getSortType())
                ? Sort.by(Sort.Order.asc(request.getSortField()), Sort.Order.asc("id"))
                : Sort.by(Sort.Order.desc(request.getSortField()), Sort.Order.desc("id"));

        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        Page<Target> targetPage = targetRepository.search(request.getKeyword(), pageable);
        return OffsetPageResponse.from(targetPage.map(TargetDto::from));
    }

    @Transactional
    @Override
    public Long getOrCreateTargetId(String name, Long categoryId) {
        return targetRepository.findByNameAndCategoryId(name, categoryId)
                .map(Target::getId)
                .orElseGet(() -> {
                    try {
                        Target saved = targetRepository.save(
                                Target.builder()
                                        .name(name)
                                        .categoryId(categoryId)
                                        .build()
                        );
                        return saved.getId();
                    } catch (DataIntegrityViolationException e) {
                        // 동시 요청으로 이미 생성된 경우
                        return targetRepository.findByNameAndCategoryId(name, categoryId)
                                .map(Target::getId)
                                .orElseThrow(() -> e);
                    }
                });
    }

    @Override
    public List<TargetSuggestionResponse> suggestTargets(String q, int size) {
        String keyword = (q == null) ? "" : q.trim();
        if(keyword.isBlank()) return List.of();

        int limit = Math.max(1, Math.min(size, 5));

        return targetRepository.suggest(keyword, limit).stream()
                .map(row -> TargetSuggestionResponse.builder()
                        .targetId(row.getTargetId())
                        .name(row.getName())
                        .score(row.getScore())
                        .build())
                .toList();
    }

    private void validate(TargetSearchRequest request) {
        if (request.getKeyword() == null || request.getKeyword().isBlank()) {
            throw new CustomException(ErrorCode.INVALID_KEYWORD);
        }
        if (!ALLOWED_SEARCH_FIELDS.contains(request.getSearchField())) {
            throw new CustomException(ErrorCode.INVALID_SEARCH_FIELD);
        }
        if (!ALLOWED_SORT_FIELDS.contains(request.getSortField())) {
            throw new CustomException(ErrorCode.INVALID_SORT_FIELD);
        }
        if (!ALLOWED_SORT_TYPES.contains(request.getSortType().toUpperCase())) {
            throw new CustomException(ErrorCode.INVALID_SORT_TYPE);
        }
        if (request.getPage() < 0) {
            throw new CustomException(ErrorCode.INVALID_PAGE);
        }
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }
    }

    private Target findTargetOrThrow(Long targetId) {
        return targetRepository.findById(targetId)
                .orElseThrow(() -> new CustomException(ErrorCode.TARGET_NOT_FOUND));
    }

    private String normalizeName(String name) {
        return name.trim();
    }
}
