package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.entity.Target;
import com.star.wishhourbe.target.repository.TargetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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

    @Override
    public CursorPageResponse<TargetDto> searchTargets(TargetSearchRequest request) {
        validate(request);

        // size + 1로 조회하여 hasNext 판별
        int fetchSize = request.getSize() + 1;
        Pageable pageable = PageRequest.of(0, fetchSize);

        List<Target> targets = fetchTargets(request, pageable);

        boolean hasNext = targets.size() > request.getSize();
        if (hasNext) {
            targets = targets.subList(0, request.getSize());
        }

        List<TargetDto> items = targets.stream()
                .map(TargetDto::from)
                .toList();

        String nextCursor = null;
        if (hasNext && !items.isEmpty()) {
            TargetDto last = items.get(items.size() - 1);
            nextCursor = last.getName() + "_" + last.getTargetId();
        }

        return CursorPageResponse.of(items, nextCursor, hasNext);
    }

    private List<Target> fetchTargets(TargetSearchRequest request, Pageable pageable) {
        String keyword = request.getKeyword();
        boolean isAsc = "ASC".equalsIgnoreCase(request.getSortType());

        if (request.getCursor() == null) {
            return isAsc
                    ? targetRepository.searchFirstPageAsc(keyword, pageable)
                    : targetRepository.searchFirstPageDesc(keyword, pageable);
        }

        String cursorName = parseCursorName(request.getCursor());
        Long cursorId = parseCursorId(request.getCursor());

        return isAsc
                ? targetRepository.searchNextPageAsc(keyword, cursorName, cursorId, pageable)
                : targetRepository.searchNextPageDesc(keyword, cursorName, cursorId, pageable);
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
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }
        if (request.getCursor() != null) {
            validateCursor(request.getCursor());
        }
    }

    private void validateCursor(String cursor) {
        int lastUnderscore = cursor.lastIndexOf("_");
        if (lastUnderscore <= 0 || lastUnderscore == cursor.length() - 1) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
        try {
            Long.parseLong(cursor.substring(lastUnderscore + 1));
        } catch (NumberFormatException e) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
    }

    private String parseCursorName(String cursor) {
        return cursor.substring(0, cursor.lastIndexOf("_"));
    }

    private Long parseCursorId(String cursor) {
        return Long.parseLong(cursor.substring(cursor.lastIndexOf("_") + 1));
    }
}