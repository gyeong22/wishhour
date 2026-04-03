package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import com.star.wishhourbe.wish.dto.InboxWishSearchRequest;
import com.star.wishhourbe.wish.dto.WishSummaryResponse;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import com.star.wishhourbe.wish.repository.WishRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WishServiceImplInboxTest")
class WishServiceImplInboxTest {

    private static final Long USER_ID = 10L;

    @Mock
    private WishRepository wishRepository;

    @Mock
    private CountryRepository countryRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private WishServiceImpl wishService;

    private Wish createWish(Long id, String content, WishStatus status, Instant createdAt) {
        Wish wish = new Wish();
        ReflectionTestUtils.setField(wish, "id", id);
        ReflectionTestUtils.setField(wish, "content", content);
        ReflectionTestUtils.setField(wish, "status", status);
        ReflectionTestUtils.setField(wish, "createdAt", createdAt);
        ReflectionTestUtils.setField(wish, "recipientUserId", USER_ID);
        return wish;
    }

    private Wish createActiveWish(Long id, String content, Instant createdAt) {
        return createWish(id, content, WishStatus.ACTIVE, createdAt);
    }

    private InboxWishSearchRequest createRequest() {
        return new InboxWishSearchRequest();
    }

    private void stubRecipientUser() {
        User recipientUser = User.builder()
                .email("recipient@example.com")
                .password("password123")
                .nickname("recipient")
                .build();
        ReflectionTestUtils.setField(recipientUser, "id", USER_ID);
        when(userRepository.getUserById(USER_ID)).thenReturn(recipientUser);
    }

    private void assertValidationError(InboxWishSearchRequest request, ErrorCode expectedCode) {
        assertThatThrownBy(() -> wishService.searchInboxWishes(USER_ID, request))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(expectedCode));
    }

    @Nested
    @DisplayName("Validation")
    class ValidationTests {

        @Test
        void rejectsNegativePage() {
            InboxWishSearchRequest request = createRequest();
            request.setPage(-1);

            assertValidationError(request, ErrorCode.INVALID_PAGE);
        }

        @Test
        void rejectsZeroSize() {
            InboxWishSearchRequest request = createRequest();
            request.setSize(0);

            assertValidationError(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        void rejectsSizeAboveFifty() {
            InboxWishSearchRequest request = createRequest();
            request.setSize(51);

            assertValidationError(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        void rejectsUnsupportedSearchField() {
            InboxWishSearchRequest request = createRequest();
            request.setSearchField("target");

            assertValidationError(request, ErrorCode.INVALID_SEARCH_FIELD);
        }

        @Test
        void rejectsUnsupportedSortField() {
            InboxWishSearchRequest request = createRequest();
            request.setSortField("name");

            assertValidationError(request, ErrorCode.INVALID_SORT_FIELD);
        }

        @Test
        void rejectsUnsupportedSortType() {
            InboxWishSearchRequest request = createRequest();
            request.setSortType("RANDOM");

            assertValidationError(request, ErrorCode.INVALID_SORT_TYPE);
        }
    }

    @Nested
    @DisplayName("Search")
    class SearchTests {

        @Test
        void returnsInboxWishes() {
            InboxWishSearchRequest request = createRequest();
            request.setSize(10);
            stubRecipientUser();

            Instant latest = Instant.parse("2026-03-04T12:30:00Z");
            Instant older = Instant.parse("2026-03-04T11:20:00Z");

            List<Wish> wishes = List.of(
                    createActiveWish(201L, "Project goes well", latest),
                    createActiveWish(198L, "Stay healthy", older)
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 25);

            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class))).thenReturn(wishPage);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            assertThat(result.getContent()).hasSize(2);
            assertThat(result.getContent().get(0).getWishId()).isEqualTo(201L);
            assertThat(result.getContent().get(0).getRecipientUser()).isEqualTo("recipient");
            assertThat(result.getTotalElements()).isEqualTo(25);
            assertThat(result.getTotalPages()).isEqualTo(3);
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        void returnsEmptyPageWhenNoInboxWishExists() {
            InboxWishSearchRequest request = createRequest();
            Page<Wish> wishPage = new PageImpl<>(List.of(), Pageable.ofSize(10), 0);

            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class))).thenReturn(wishPage);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            assertThat(result.getContent()).isEmpty();
            assertThat(result.getTotalElements()).isZero();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        void filtersInboxWishesByKeyword() {
            InboxWishSearchRequest request = createRequest();
            request.setKeyword("project");
            stubRecipientUser();

            List<Wish> wishes = List.of(
                    createActiveWish(201L, "Project goes well", Instant.parse("2026-03-04T12:30:00Z"))
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 1);

            when(wishRepository.findInboxWishesWithKeyword(eq(USER_ID), eq("project"), any(Pageable.class)))
                    .thenReturn(wishPage);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            assertThat(result.getContent()).hasSize(1);
            assertThat(result.getContent().get(0).getContent()).isEqualTo("Project goes well");
            assertThat(result.getContent().get(0).getRecipientUser()).isEqualTo("recipient");
        }
    }

    @Nested
    @DisplayName("Preview")
    class PreviewTests {

        @Test
        void truncatesLongActiveWishPreview() {
            InboxWishSearchRequest request = createRequest();
            stubRecipientUser();

            String longContent = "This is a very long inbox wish content that should be truncated in preview output.";
            List<Wish> wishes = List.of(
                    createActiveWish(1L, longContent, Instant.parse("2026-03-04T12:00:00Z"))
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 1);

            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class))).thenReturn(wishPage);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            assertThat(result.getContent().get(0).getContent()).isEqualTo(longContent);
            assertThat(result.getContent().get(0).getPreview()).hasSize(53);
            assertThat(result.getContent().get(0).getPreview()).endsWith("...");
        }

        @Test
        void usesStatusMessageForInactiveWishPreview() {
            InboxWishSearchRequest request = createRequest();
            stubRecipientUser();

            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(
                    createWish(1L, "hidden content", WishStatus.HIDDEN, time),
                    createWish(2L, "deleted content", WishStatus.DELETED, time.minusSeconds(60)),
                    createWish(3L, "reported content", WishStatus.REPORTED, time.minusSeconds(120))
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 3);

            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class))).thenReturn(wishPage);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            assertThat(result.getContent().get(0).getPreview()).isEqualTo(WishStatus.HIDDEN.getMessage());
            assertThat(result.getContent().get(1).getPreview()).isEqualTo(WishStatus.DELETED.getMessage());
            assertThat(result.getContent().get(2).getPreview()).isEqualTo(WishStatus.REPORTED.getMessage());
        }
    }
}
