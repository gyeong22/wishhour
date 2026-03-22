package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.wish.dto.InboxWishDto;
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
@DisplayName("WishServiceImpl - 나에게 온 소원 조회")
class WishServiceImplInboxTest {

    @Mock
    private WishRepository wishRepository;

    @Mock
    private CountryRepository countryRepository;

    @InjectMocks
    private WishServiceImpl wishService;

    private static final Long USER_ID = 10L;

    // ===== 헬퍼 메서드 =====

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

    private void 에러코드_검증(InboxWishSearchRequest request, ErrorCode expectedCode) {
        assertThatThrownBy(() -> wishService.searchInboxWishes(USER_ID, request))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode())
                        .isEqualTo(expectedCode));
    }

    // ===== 파라미터 검증 =====

    @Nested
    @DisplayName("파라미터 검증")
    class 파라미터_검증 {

        @Test
        @DisplayName("page=-1 → INVALID_PAGE")
        void page_음수() {
            InboxWishSearchRequest request = createRequest();
            request.setPage(-1);
            에러코드_검증(request, ErrorCode.INVALID_PAGE);
        }

        @Test
        @DisplayName("size=0 → INVALID_SIZE")
        void size_최솟값_미만() {
            InboxWishSearchRequest request = createRequest();
            request.setSize(0);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("size=51 → INVALID_SIZE")
        void size_최댓값_초과() {
            InboxWishSearchRequest request = createRequest();
            request.setSize(51);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("searchField='target' → INVALID_SEARCH_FIELD")
        void searchField_허용범위_벗어남() {
            InboxWishSearchRequest request = createRequest();
            request.setSearchField("target");
            에러코드_검증(request, ErrorCode.INVALID_SEARCH_FIELD);
        }

        @Test
        @DisplayName("sortField='name' → INVALID_SORT_FIELD")
        void sortField_허용범위_벗어남() {
            InboxWishSearchRequest request = createRequest();
            request.setSortField("name");
            에러코드_검증(request, ErrorCode.INVALID_SORT_FIELD);
        }

        @Test
        @DisplayName("sortType='RANDOM' → INVALID_SORT_TYPE")
        void sortType_허용범위_벗어남() {
            InboxWishSearchRequest request = createRequest();
            request.setSortType("RANDOM");
            에러코드_검증(request, ErrorCode.INVALID_SORT_TYPE);
        }
    }

    // ===== 전체 조회 =====

    @Nested
    @DisplayName("전체 조회 (keyword 없음)")
    class 전체_조회 {

        @Test
        @DisplayName("받은 소원 2건, 총 25건, 3페이지")
        void 결과_있음() {
            // given
            InboxWishSearchRequest request = createRequest();
            request.setSize(10);

            Instant t1 = Instant.parse("2026-03-04T12:30:00Z");
            Instant t2 = Instant.parse("2026-03-04T11:20:00Z");

            List<Wish> wishes = List.of(
                    createActiveWish(201L, "프로젝트 잘 되게 해주세요!", t1),
                    createActiveWish(198L, "올해는 꼭 건강했으면 좋겠어요", t2)
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 25);
            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishPage);

            // when
            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            // then
            assertThat(result.getContent()).hasSize(2);
            assertThat(result.getContent().get(0).getWishId()).isEqualTo(201L);
            assertThat(result.getTotalElements()).isEqualTo(25);
            assertThat(result.getTotalPages()).isEqualTo(3);
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("받은 소원 0건")
        void 결과_없음() {
            // given
            InboxWishSearchRequest request = createRequest();
            Page<Wish> wishPage = new PageImpl<>(List.of(), Pageable.ofSize(10), 0);
            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishPage);

            // when
            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            // then
            assertThat(result.getContent()).isEmpty();
            assertThat(result.getTotalElements()).isEqualTo(0);
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== keyword 검색 =====

    @Nested
    @DisplayName("keyword 검색")
    class keyword_검색 {

        @Test
        @DisplayName("keyword='프로젝트' → 매칭 소원만 반환")
        void keyword_검색_결과() {
            // given
            InboxWishSearchRequest request = createRequest();
            request.setKeyword("프로젝트");

            List<Wish> wishes = List.of(
                    createActiveWish(201L, "프로젝트 잘 되게 해주세요!",
                            Instant.parse("2026-03-04T12:30:00Z"))
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 1);
            when(wishRepository.findInboxWishesWithKeyword(eq(USER_ID), eq("프로젝트"), any(Pageable.class)))
                    .thenReturn(wishPage);

            // when
            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            // then
            assertThat(result.getContent()).hasSize(1);
            assertThat(result.getContent().get(0).getContent()).isEqualTo("프로젝트 잘 되게 해주세요!");
        }
    }

    // ===== preview 규칙 =====

    @Nested
    @DisplayName("preview 변환 규칙")
    class preview_변환 {

        @Test
        @DisplayName("ACTIVE + 30자 초과 → 앞 30자 + '...'")
        void ACTIVE_말줄임() {
            // given
            InboxWishSearchRequest request = createRequest();
            String longContent = "이번 프로젝트 꼭 성공하게 해주세요 정말 간절히 원합니다 제발요 부탁합니다";

            List<Wish> wishes = List.of(createActiveWish(1L, longContent,
                    Instant.parse("2026-03-04T12:00:00Z")));
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 1);
            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishPage);

            // when
            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            // then
            assertThat(result.getContent().get(0).getContent()).hasSize(33);
            assertThat(result.getContent().get(0).getContent()).endsWith("...");
        }

        @Test
        @DisplayName("HIDDEN → '숨겨진 소원입니다.', DELETED → '삭제된 소원입니다.', REPORTED → '신고된 소원입니다.'")
        void 비활성_상태_대체_메시지() {
            // given
            InboxWishSearchRequest request = createRequest();
            Instant time = Instant.parse("2026-03-04T12:00:00Z");

            List<Wish> wishes = List.of(
                    createWish(1L, "내용1", WishStatus.HIDDEN, time),
                    createWish(2L, "내용2", WishStatus.DELETED, time.minusSeconds(60)),
                    createWish(3L, "내용3", WishStatus.REPORTED, time.minusSeconds(120))
            );
            Page<Wish> wishPage = new PageImpl<>(wishes, Pageable.ofSize(10), 3);
            when(wishRepository.findInboxWishes(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishPage);

            // when
            OffsetPageResponse<WishSummaryResponse> result = wishService.searchInboxWishes(USER_ID, request);

            // then
            assertThat(result.getContent().get(0).getContent()).isEqualTo("숨겨진 소원입니다.");
            assertThat(result.getContent().get(1).getContent()).isEqualTo("삭제된 소원입니다.");
            assertThat(result.getContent().get(2).getContent()).isEqualTo("신고된 소원입니다.");
        }
    }
}
