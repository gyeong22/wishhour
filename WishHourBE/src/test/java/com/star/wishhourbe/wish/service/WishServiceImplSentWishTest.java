package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.wish.dto.SentWishSearchRequest;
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
import org.springframework.data.domain.PageRequest;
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
        @DisplayName("sortType='RANDOM' → INVALID_SORT_TYPE")
        void sortType_허용범위_벗어남() {
            SentWishSearchRequest request = createRequest();
            request.setSortType("RANDOM");
            에러코드_검증(request, ErrorCode.INVALID_SORT_TYPE);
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
    }

    // ===== 전체 조회 (keyword 없음) =====

    @Nested
    @DisplayName("전체 조회 (keyword 없음)")
    class 전체_조회 {

        @Test
        @DisplayName("내 소원 2건 반환, hasNext=true")
        void 결과_있음_다음페이지_있음() {
            SentWishSearchRequest request = createRequest();
            request.setSize(2);

            Instant t1 = Instant.parse("2026-03-04T12:30:00Z");
            Instant t2 = Instant.parse("2026-03-04T12:00:00Z");

            List<Wish> wishes = List.of(
                    createActiveWish(202L, "프로젝트 성공!", t1),
                    createActiveWish(201L, "건강하게 해주세요", t2)
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 2), 5);
            when(wishRepository.findSentWishes(eq(USER_ID), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent()).hasSize(2);
            assertThat(result.getContent().get(0).getWishId()).isEqualTo(202L);
            assertThat(result.getContent().get(0).getContent()).isEqualTo("프로젝트 성공!");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("내 소원 0건 → 빈 응답")
        void 결과_없음() {
            SentWishSearchRequest request = createRequest();
            Page<Wish> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(wishRepository.findSentWishes(eq(USER_ID), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent()).isEmpty();
            assertThat(result.isHasNext()).isFalse();
        }

//        @Test
//        @DisplayName("2페이지 조회 → page=1 반환")
//        void 2페이지_조회() {
//            SentWishSearchRequest request = createRequest();
//            request.setPage(1);
//            request.setSize(5);
//
//            List<Wish> wishes = List.of(
//                    createActiveWish(100L, "소원", Instant.parse("2026-03-04T10:00:00Z"))
//            );
//            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(1, 5), 6);
//            when(wishRepository.findSentWishes(eq(USER_ID), any(Pageable.class))).thenReturn(page);
//
//            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);
//
//            assertThat(result.getPage()).isEqualTo(1);
//            assertThat(result.getTotalElements()).isEqualTo(6);
//            assertThat(result.isHasNext()).isFalse();
//        }
    }

    // ===== keyword 검색 =====

    @Nested
    @DisplayName("keyword 검색")
    class keyword_검색 {

        @Test
        @DisplayName("keyword='프로젝트' → 매칭 소원만 반환")
        void keyword_검색_결과_있음() {
            SentWishSearchRequest request = createRequest();
            request.setKeyword("프로젝트");

            List<Wish> wishes = List.of(
                    createActiveWish(202L, "프로젝트 성공!", Instant.parse("2026-03-04T12:30:00Z"))
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.findSentWishesWithKeyword(eq(USER_ID), eq("프로젝트"), any(Pageable.class)))
                    .thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent()).hasSize(1);
            assertThat(result.getContent().get(0).getContent()).isEqualTo("프로젝트 성공!");
        }

        @Test
        @DisplayName("keyword='없는키워드' → 0건 반환")
        void keyword_검색_결과_없음() {
            SentWishSearchRequest request = createRequest();
            request.setKeyword("없는키워드");

            Page<Wish> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(wishRepository.findSentWishesWithKeyword(eq(USER_ID), eq("없는키워드"), any(Pageable.class)))
                    .thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent()).isEmpty();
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
            SentWishSearchRequest request = createRequest();
            List<Wish> wishes = List.of(
                    createWish(1L, "숨겨진 내용이지만 본인은 볼 수 있다", WishStatus.HIDDEN,
                            Instant.parse("2026-03-04T12:00:00Z"))
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.findSentWishes(eq(USER_ID), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent().get(0).getContent()).isEqualTo("숨겨진 내용이지만 본인은 볼 수 있다");
        }

        @Test
        @DisplayName("DELETED, REPORTED 상태여도 content 전문 노출")
        void 모든_status_전문_노출() {
            SentWishSearchRequest request = createRequest();
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(
                    createWish(1L, "삭제된 소원 내용", WishStatus.DELETED, time),
                    createWish(2L, "신고된 소원 내용", WishStatus.REPORTED, time.minusSeconds(60))
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 2);
            when(wishRepository.findSentWishes(eq(USER_ID), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchSentWishes(USER_ID, request);

            assertThat(result.getContent().get(0).getContent()).isEqualTo("삭제된 소원 내용");
            assertThat(result.getContent().get(1).getContent()).isEqualTo("신고된 소원 내용");
        }
    }
}