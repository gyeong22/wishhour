package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.wish.dto.SentWishDto;
import com.star.wishhourbe.wish.dto.SentWishSearchRequest;
import com.star.wishhourbe.wish.dto.WishDetailResponse;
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
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WishServiceImpl - 내가 보낸 소원 조회")
class WishServiceImplSentWishTest {

    @Mock
    private WishRepository wishRepository;

    @Mock
    private CountryRepository countryRepository;

    @InjectMocks
    private WishServiceImpl wishService;

    private static final Long USER_ID = 45L;

    // ===== 헬퍼 메서드 =====

    private Wish createWish(Long id, String content, WishStatus status, Instant createdAt) {
        Wish wish = new Wish();
        ReflectionTestUtils.setField(wish, "id", id);
        ReflectionTestUtils.setField(wish, "content", content);
        ReflectionTestUtils.setField(wish, "status", status);
        ReflectionTestUtils.setField(wish, "createdAt", createdAt);
        ReflectionTestUtils.setField(wish, "writerUserId", USER_ID);
        return wish;
    }

    private Wish createActiveWish(Long id, String content, Instant createdAt) {
        return createWish(id, content, WishStatus.ACTIVE, createdAt);
    }

    private SentWishSearchRequest createRequest() {
        return new SentWishSearchRequest();
    }

    private void 에러코드_검증(SentWishSearchRequest request, ErrorCode expectedCode) {
        assertThatThrownBy(() -> wishService.searchSentWishes(USER_ID, request))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode())
                        .isEqualTo(expectedCode));
    }

    // ===== 파라미터 검증 =====

    @Nested
    @DisplayName("파라미터 검증")
    class 파라미터_검증 {

        @Test
        @DisplayName("sortField='name' → INVALID_SORT_FIELD")
        void sortField_허용범위_벗어남() {
            SentWishSearchRequest request = createRequest();
            request.setSortField("name");
            에러코드_검증(request, ErrorCode.INVALID_SORT_FIELD);
        }

        @Test
        @DisplayName("size=0 → INVALID_SIZE")
        void size_최솟값_미만() {
            SentWishSearchRequest request = createRequest();
            request.setSize(0);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("size=51 → INVALID_SIZE")
        void size_최댓값_초과() {
            SentWishSearchRequest request = createRequest();
            request.setSize(51);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("cursor='invalid' → INVALID_CURSOR")
        void cursor_형식_오류() {
            SentWishSearchRequest request = createRequest();
            request.setCursor("invalid");
            에러코드_검증(request, ErrorCode.INVALID_CURSOR);
        }
    }

    // ===== 전체 조회 (keyword 없음) =====

    @Nested
    @DisplayName("전체 조회 (keyword 없음)")
    class 전체_조회 {

        @Test
        @DisplayName("내 소원 2건 반환, hasNext=true")
        void 결과_있음_다음페이지_있음() {
            // given
            SentWishSearchRequest request = createRequest();
            request.setSize(2);

            Instant t1 = Instant.parse("2026-03-04T12:30:00Z");
            Instant t2 = Instant.parse("2026-03-04T12:00:00Z");
            Instant t3 = Instant.parse("2026-03-04T11:00:00Z");

            List<Wish> wishes = List.of(
                    createActiveWish(202L, "프로젝트 성공!", t1),
                    createActiveWish(201L, "건강하게 해주세요", t2),
                    createActiveWish(200L, "취업 성공!", t3)
            );
            when(wishRepository.findSentWishesFirstPage(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getWishId()).isEqualTo(202L);
            assertThat(result.getItems().get(0).getContent()).isEqualTo("프로젝트 성공!");
            assertThat(result.getNextCursor()).isEqualTo("2026-03-04T12:00:00Z_201");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("내 소원 0건 → 빈 응답")
        void 결과_없음() {
            // given
            SentWishSearchRequest request = createRequest();
            when(wishRepository.findSentWishesFirstPage(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(List.of());

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems()).isEmpty();
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("cursor로 다음 페이지 조회")
        void 커서_다음페이지() {
            // given
            SentWishSearchRequest request = createRequest();
            request.setCursor("2026-03-04T12:00:00Z_201");
            request.setSize(10);

            List<Wish> wishes = List.of(
                    createActiveWish(200L, "취업 성공!", Instant.parse("2026-03-04T11:00:00Z"))
            );
            when(wishRepository.findSentWishesNextPage(eq(USER_ID),
                    eq(Instant.parse("2026-03-04T12:00:00Z")), eq(201L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== keyword 검색 =====

    @Nested
    @DisplayName("keyword 검색")
    class keyword_검색 {

        @Test
        @DisplayName("keyword='프로젝트' → 매칭 소원만 반환")
        void keyword_검색_결과_있음() {
            // given
            SentWishSearchRequest request = createRequest();
            request.setKeyword("프로젝트");
            request.setSize(10);

            List<Wish> wishes = List.of(
                    createActiveWish(202L, "프로젝트 성공!", Instant.parse("2026-03-04T12:30:00Z"))
            );
            when(wishRepository.findSentWishesFirstPageWithKeyword(eq(USER_ID), eq("프로젝트"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getItems().get(0).getContent()).isEqualTo("프로젝트 성공!");
        }

        @Test
        @DisplayName("keyword + cursor 조합")
        void keyword_커서_조합() {
            // given
            SentWishSearchRequest request = createRequest();
            request.setKeyword("프로젝트");
            request.setCursor("2026-03-04T12:30:00Z_202");
            request.setSize(10);

            when(wishRepository.findSentWishesNextPageWithKeyword(eq(USER_ID), eq("프로젝트"),
                    eq(Instant.parse("2026-03-04T12:30:00Z")), eq(202L), any(Pageable.class)))
                    .thenReturn(List.of());

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems()).isEmpty();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== content 전문 노출 =====

    @Nested
    @DisplayName("content 전문 노출 (status 무관)")
    class content_전문_노출 {

        @Test
        @DisplayName("HIDDEN 상태여도 content 전문 그대로 노출")
        void HIDDEN_전문_노출() {
            // given
            SentWishSearchRequest request = createRequest();
            List<Wish> wishes = List.of(
                    createWish(1L, "숨겨진 내용이지만 본인은 볼 수 있다", WishStatus.HIDDEN,
                            Instant.parse("2026-03-04T12:00:00Z"))
            );
            when(wishRepository.findSentWishesFirstPage(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems().get(0).getContent()).isEqualTo("숨겨진 내용이지만 본인은 볼 수 있다");
//            assertThat(result.getItems().get(0).getStatus()).isEqualTo("HIDDEN");
        }

        @Test
        @DisplayName("DELETED, REPORTED 상태여도 content 전문 노출")
        void 모든_status_전문_노출() {
            // given
            SentWishSearchRequest request = createRequest();
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(
                    createWish(1L, "삭제된 소원 내용", WishStatus.DELETED, time),
                    createWish(2L, "신고된 소원 내용", WishStatus.REPORTED, time.minusSeconds(60))
            );
            when(wishRepository.findSentWishesFirstPage(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            // then
            assertThat(result.getItems().get(0).getContent()).isEqualTo("삭제된 소원 내용");
            assertThat(result.getItems().get(1).getContent()).isEqualTo("신고된 소원 내용");
        }
    }

    // ===== 대량 데이터 =====

    @Nested
    @DisplayName("대량 데이터 시나리오")
    class 대량_데이터 {

        @Test
        @DisplayName("연속 페이지네이션 3페이지 순회")
        void 연속_페이지네이션_3페이지() {
            Instant t1 = Instant.parse("2026-03-04T12:00:00Z");
            Instant t2 = Instant.parse("2026-03-04T11:00:00Z");
            Instant t3 = Instant.parse("2026-03-04T10:00:00Z");
            Instant t4 = Instant.parse("2026-03-04T09:00:00Z");
            Instant t5 = Instant.parse("2026-03-04T08:00:00Z");

            // === 1페이지 ===
            SentWishSearchRequest page1 = createRequest();
            page1.setSize(2);

            when(wishRepository.findSentWishesFirstPage(eq(USER_ID), any(Pageable.class)))
                    .thenReturn(List.of(
                            createActiveWish(5L, "소원5", t1),
                            createActiveWish(4L, "소원4", t2),
                            createActiveWish(3L, "소원3", t3)
                    ));

            CursorPageResponse<WishSummaryResponse> result1 = wishService.searchSentWishes(USER_ID, page1);
            assertThat(result1.getItems()).hasSize(2);
            assertThat(result1.getNextCursor()).isEqualTo(t2.toString() + "_4");
            assertThat(result1.isHasNext()).isTrue();

            // === 2페이지 ===
            SentWishSearchRequest page2 = createRequest();
            page2.setSize(2);
            page2.setCursor(result1.getNextCursor());

            when(wishRepository.findSentWishesNextPage(eq(USER_ID), eq(t2), eq(4L), any(Pageable.class)))
                    .thenReturn(List.of(
                            createActiveWish(3L, "소원3", t3),
                            createActiveWish(2L, "소원2", t4),
                            createActiveWish(1L, "소원1", t5)
                    ));

            CursorPageResponse<WishSummaryResponse> result2 = wishService.searchSentWishes(USER_ID, page2);
            assertThat(result2.getItems()).hasSize(2);
            assertThat(result2.isHasNext()).isTrue();

            // === 3페이지 (마지막) ===
            SentWishSearchRequest page3 = createRequest();
            page3.setSize(2);
            page3.setCursor(result2.getNextCursor());

            when(wishRepository.findSentWishesNextPage(eq(USER_ID), eq(t4), eq(2L), any(Pageable.class)))
                    .thenReturn(List.of(createActiveWish(1L, "소원1", t5)));

            CursorPageResponse<WishSummaryResponse> result3 = wishService.searchSentWishes(USER_ID, page3);
            assertThat(result3.getItems()).hasSize(1);
            assertThat(result3.getNextCursor()).isNull();
            assertThat(result3.isHasNext()).isFalse();
        }
    }
}
