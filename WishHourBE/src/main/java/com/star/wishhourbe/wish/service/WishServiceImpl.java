package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.wish.dto.*;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.repository.WishRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WishServiceImpl implements WishService {

    private static final Set<String> ALLOWED_SEARCH_FIELDS = Set.of("content");
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt");
    private static final Set<String> ALLOWED_SORT_TYPES = Set.of("ASC", "DESC");

    private final WishRepository wishRepository;
    private final CountryRepository countryRepository;

    @Override
    public CursorPageResponse<WishDto> searchWishes(WishSearchRequest request) {
        validate(request);

        int fetchSize = request.getSize() + 1;
        Pageable pageable = PageRequest.of(0, fetchSize);

        List<Wish> wishes = fetchWishes(request, pageable);

        boolean hasNext = wishes.size() > request.getSize();
        if (hasNext) {
            wishes = wishes.subList(0, request.getSize());
        }

        List<WishDto> items = wishes.stream()
                .map(WishDto::from)
                .toList();

        String nextCursor = null;
        if (hasNext && !items.isEmpty()) {
            WishDto last = items.get(items.size() - 1);
            nextCursor = last.getCreatedAt().toString() + "_" + last.getWishId();
        }

        return CursorPageResponse.of(items, nextCursor, hasNext);
    }

    private List<Wish> fetchWishes(WishSearchRequest request, Pageable pageable) {
        String keyword = request.getKeyword();
        boolean isDesc = "DESC".equalsIgnoreCase(request.getSortType());
        Long countryId = request.getCountryId();
        boolean hasCountry = countryId != null;

        if (request.getCursor() == null) {
            return fetchFirstPage(keyword, countryId, hasCountry, isDesc, pageable);
        }

        Instant cursorCreatedAt = parseCursorCreatedAt(request.getCursor());
        Long cursorId = parseCursorId(request.getCursor());

        return fetchNextPage(keyword, countryId, hasCountry, isDesc, cursorCreatedAt, cursorId, pageable);
    }

    private List<Wish> fetchFirstPage(String keyword, Long countryId, boolean hasCountry,
                                       boolean isDesc, Pageable pageable) {
        if (hasCountry && isDesc) {
            return wishRepository.searchFirstPageDescWithCountry(keyword, countryId, pageable);
        }
        if (hasCountry) {
            return wishRepository.searchFirstPageAscWithCountry(keyword, countryId, pageable);
        }
        if (isDesc) {
            return wishRepository.searchFirstPageDesc(keyword, pageable);
        }
        return wishRepository.searchFirstPageAsc(keyword, pageable);
    }

    private List<Wish> fetchNextPage(String keyword, Long countryId, boolean hasCountry,
                                      boolean isDesc, Instant cursorCreatedAt, Long cursorId,
                                      Pageable pageable) {
        if (hasCountry && isDesc) {
            return wishRepository.searchNextPageDescWithCountry(keyword, countryId, cursorCreatedAt, cursorId, pageable);
        }
        if (hasCountry) {
            return wishRepository.searchNextPageAscWithCountry(keyword, countryId, cursorCreatedAt, cursorId, pageable);
        }
        if (isDesc) {
            return wishRepository.searchNextPageDesc(keyword, cursorCreatedAt, cursorId, pageable);
        }
        return wishRepository.searchNextPageAsc(keyword, cursorCreatedAt, cursorId, pageable);
    }

    private void validate(WishSearchRequest request) {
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
        if (request.getCountryId() != null) {
            countryRepository.findById(request.getCountryId())
                    .orElseThrow(() -> new CustomException(ErrorCode.COUNTRY_NOT_FOUND));
        }
        if (request.getCursor() != null) {
            validateCursor(request.getCursor());
        }
    }

    private void validateCursor(String cursor) {
        int firstUnderscore = cursor.indexOf("_");
        if (firstUnderscore <= 0 || firstUnderscore == cursor.length() - 1) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
        try {
            Instant.parse(cursor.substring(0, firstUnderscore));
            Long.parseLong(cursor.substring(firstUnderscore + 1));
        } catch (Exception e) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
    }

    @Override
    public CursorPageResponse<SentWishDto> searchSentWishes(Long userId, SentWishSearchRequest request) {
        validateSentWishRequest(request);

        int fetchSize = request.getSize() + 1;
        Pageable pageable = PageRequest.of(0, fetchSize);

        List<Wish> wishes = fetchSentWishes(userId, request, pageable);

        boolean hasNext = wishes.size() > request.getSize();
        if (hasNext) {
            wishes = wishes.subList(0, request.getSize());
        }

        List<SentWishDto> items = wishes.stream()
                .map(SentWishDto::from)
                .toList();

        String nextCursor = null;
        if (hasNext && !items.isEmpty()) {
            SentWishDto last = items.get(items.size() - 1);
            nextCursor = last.getCreatedAt().toString() + "_" + last.getWishId();
        }

        return CursorPageResponse.of(items, nextCursor, hasNext);
    }

    private List<Wish> fetchSentWishes(Long userId, SentWishSearchRequest request, Pageable pageable) {
        boolean hasKeyword = request.getKeyword() != null && !request.getKeyword().isBlank();

        if (request.getCursor() == null) {
            if (hasKeyword) {
                return wishRepository.findSentWishesFirstPageWithKeyword(userId, request.getKeyword(), pageable);
            }
            return wishRepository.findSentWishesFirstPage(userId, pageable);
        }

        Instant cursorCreatedAt = parseCursorCreatedAt(request.getCursor());
        Long cursorId = parseCursorId(request.getCursor());

        if (hasKeyword) {
            return wishRepository.findSentWishesNextPageWithKeyword(userId, request.getKeyword(), cursorCreatedAt, cursorId, pageable);
        }
        return wishRepository.findSentWishesNextPage(userId, cursorCreatedAt, cursorId, pageable);
    }

    private void validateSentWishRequest(SentWishSearchRequest request) {
        if (!ALLOWED_SORT_FIELDS.contains(request.getSortField())) {
            throw new CustomException(ErrorCode.INVALID_SORT_FIELD);
        }
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }
        if (request.getCursor() != null) {
            validateCursor(request.getCursor());
        }
    }

    @Override
    public OffsetPageResponse<InboxWishDto> searchInboxWishes(Long userId, InboxWishSearchRequest request) {
        validateInboxRequest(request);

        Sort sort = "ASC".equalsIgnoreCase(request.getSortType())
                ? Sort.by(Sort.Order.asc(request.getSortField()), Sort.Order.asc("id"))
                : Sort.by(Sort.Order.desc(request.getSortField()), Sort.Order.desc("id"));

        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        boolean hasKeyword = request.getKeyword() != null && !request.getKeyword().isBlank();

        Page<Wish> wishPage = hasKeyword
                ? wishRepository.findInboxWishesWithKeyword(userId, request.getKeyword(), pageable)
                : wishRepository.findInboxWishes(userId, pageable);

        Page<InboxWishDto> dtoPage = wishPage.map(InboxWishDto::from);
        return OffsetPageResponse.from(dtoPage);
    }

    private void validateInboxRequest(InboxWishSearchRequest request) {
        if (request.getPage() < 0) {
            throw new CustomException(ErrorCode.INVALID_PAGE);
        }
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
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
    }

    private Instant parseCursorCreatedAt(String cursor) {
        return Instant.parse(cursor.substring(0, cursor.indexOf("_")));
    }

    private Long parseCursorId(String cursor) {
        return Long.parseLong(cursor.substring(cursor.indexOf("_") + 1));
    }
}
