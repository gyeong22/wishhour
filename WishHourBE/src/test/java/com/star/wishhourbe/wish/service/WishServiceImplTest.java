package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.wish.dto.WishDto;
import com.star.wishhourbe.wish.dto.WishSearchRequest;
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
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WishServiceImpl - 소원 검색 서비스")
class WishServiceImplTest {

    @Mock
    private WishRepository wishRepository;

    @Mock
    private CountryRepository countryRepository;

    @InjectMocks
    private WishServiceImpl wishService;

    // ===== 헬퍼 메서드 =====

    private Wish createWish(Long id, String content, WishStatus status, Instant createdAt) {
        Wish wish = new Wish();
        ReflectionTestUtils.setField(wish, "id", id);
        ReflectionTestUtils.setField(wish, "content", content);
        ReflectionTestUtils.setField(wish, "status", status);
        ReflectionTestUtils.setField(wish, "createdAt", createdAt);
        return wish;
    }

    private Wish createActiveWish(Long id, String content, Instant createdAt) {
        return createWish(id, content, WishStatus.ACTIVE, createdAt);
    }

    private WishSearchRequest createRequest(String keyword) {
        WishSearchRequest request = new WishSearchRequest();
        request.setKeyword(keyword);
        return request;
    }

    private void 에러코드_검증(WishSearchRequest request, ErrorCode expectedCode) {
        assertThatThrownBy(() -> wishService.searchWishes(request))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode())
                        .isEqualTo(expectedCode));
    }

    // ===== 파라미터 검증 =====

    @Nested
    @DisplayName("파라미터 검증")
    class 파라미터_검증 {

        @Test
        @DisplayName("keyword=null → INVALID_KEYWORD")
        void keyword_null() {
            에러코드_검증(createRequest(null), ErrorCode.INVALID_KEYWORD);
        }

        @Test
        @DisplayName("keyword='  ' (공백) → INVALID_KEYWORD")
        void keyword_공백() {
            에러코드_검증(createRequest("  "), ErrorCode.INVALID_KEYWORD);
        }

        @Test
        @DisplayName("searchField='target' → INVALID_SEARCH_FIELD")
        void searchField_허용범위_벗어남() {
            WishSearchRequest request = createRequest("취업");
            request.setSearchField("target");
            에러코드_검증(request, ErrorCode.INVALID_SEARCH_FIELD);
        }

        @Test
        @DisplayName("sortField='name' → INVALID_SORT_FIELD")
        void sortField_허용범위_벗어남() {
            WishSearchRequest request = createRequest("취업");
            request.setSortField("name");
            에러코드_검증(request, ErrorCode.INVALID_SORT_FIELD);
        }

        @Test
        @DisplayName("sortType='RANDOM' → INVALID_SORT_TYPE")
        void sortType_허용범위_벗어남() {
            WishSearchRequest request = createRequest("취업");
            request.setSortType("RANDOM");
            에러코드_검증(request, ErrorCode.INVALID_SORT_TYPE);
        }

        @Test
        @DisplayName("size=0 → INVALID_SIZE")
        void size_최솟값_미만() {
            WishSearchRequest request = createRequest("취업");
            request.setSize(0);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("size=51 → INVALID_SIZE")
        void size_최댓값_초과() {
            WishSearchRequest request = createRequest("취업");
            request.setSize(51);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("cursor='invalid' → INVALID_CURSOR")
        void cursor_형식_오류() {
            WishSearchRequest request = createRequest("취업");
            request.setCursor("invalid");
            에러코드_검증(request, ErrorCode.INVALID_CURSOR);
        }

        @Test
        @DisplayName("cursor='notadate_98' → INVALID_CURSOR")
        void cursor_날짜_파싱_오류() {
            WishSearchRequest request = createRequest("취업");
            request.setCursor("notadate_98");
            에러코드_검증(request, ErrorCode.INVALID_CURSOR);
        }

        @Test
        @DisplayName("countryId=999 (존재하지 않음) → COUNTRY_NOT_FOUND")
        void countryId_존재하지_않음() {
            WishSearchRequest request = createRequest("취업");
            request.setCountryId(999L);
            when(countryRepository.findById(999L)).thenReturn(Optional.empty());
            에러코드_검증(request, ErrorCode.COUNTRY_NOT_FOUND);
        }
    }

    // ===== 첫 페이지 조회 =====

    @Nested
    @DisplayName("첫 페이지 조회 (cursor 없음)")
    class 첫_페이지_조회 {

        @Test
        @DisplayName("keyword='취업', DESC → 2건 반환, hasNext=true")
        void 결과_있음_다음페이지_있음() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setSize(2);

            Instant time1 = Instant.parse("2026-03-04T12:00:00Z");
            Instant time2 = Instant.parse("2026-03-04T11:40:00Z");
            Instant time3 = Instant.parse("2026-03-04T11:20:00Z");

            List<Wish> wishes = List.of(
                    createActiveWish(101L, "취업 성공하게 해주세요", time1),
                    createActiveWish(98L, "올해는 꼭 취업했으면 좋겠어요", time2),
                    createActiveWish(95L, "취업 기원합니다", time3)
            );
            when(wishRepository.searchFirstPageDesc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getWishId()).isEqualTo(101L);
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("취업 성공하게 해주세요");
            assertThat(result.getNextCursor()).isEqualTo("2026-03-04T11:40:00Z_98");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("keyword='zzz' → 0건 반환")
        void 결과_없음() {
            // given
            WishSearchRequest request = createRequest("zzz");
            when(wishRepository.searchFirstPageDesc(eq("zzz"), any(Pageable.class)))
                    .thenReturn(List.of());

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).isEmpty();
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== 커서 기반 다음 페이지 =====

    @Nested
    @DisplayName("다음 페이지 조회 (cursor 있음)")
    class 다음_페이지_조회 {

        @Test
        @DisplayName("cursor로 DESC 다음 페이지 → 1건 반환, 마지막 페이지")
        void DESC_마지막페이지() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setCursor("2026-03-04T11:40:00Z_98");
            request.setSize(10);

            Instant time = Instant.parse("2026-03-04T11:20:00Z");
            List<Wish> wishes = List.of(createActiveWish(95L, "취업 기원합니다", time));
            when(wishRepository.searchNextPageDesc(eq("취업"),
                    eq(Instant.parse("2026-03-04T11:40:00Z")), eq(98L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("cursor로 DESC 다음 페이지 → 2건 반환, hasNext=true")
        void DESC_다음페이지_있음() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setCursor("2026-03-04T12:00:00Z_101");
            request.setSize(2);

            List<Wish> wishes = List.of(
                    createActiveWish(98L, "올해는 꼭 취업했으면", Instant.parse("2026-03-04T11:40:00Z")),
                    createActiveWish(95L, "취업 기원합니다", Instant.parse("2026-03-04T11:20:00Z")),
                    createActiveWish(90L, "취업 화이팅", Instant.parse("2026-03-04T11:00:00Z"))
            );
            when(wishRepository.searchNextPageDesc(eq("취업"),
                    eq(Instant.parse("2026-03-04T12:00:00Z")), eq(101L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getNextCursor()).isEqualTo("2026-03-04T11:20:00Z_95");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("ASC 정렬로 첫 페이지 조회")
        void ASC_첫페이지() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setSortType("ASC");
            request.setSize(2);

            List<Wish> wishes = List.of(
                    createActiveWish(90L, "취업 화이팅", Instant.parse("2026-03-04T10:00:00Z")),
                    createActiveWish(95L, "취업 기원합니다", Instant.parse("2026-03-04T11:20:00Z")),
                    createActiveWish(98L, "취업 성공!", Instant.parse("2026-03-04T11:40:00Z"))
            );
            when(wishRepository.searchFirstPageAsc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getWishId()).isEqualTo(90L);
            assertThat(result.getItems().get(1).getWishId()).isEqualTo(95L);
            assertThat(result.getNextCursor()).isEqualTo("2026-03-04T11:20:00Z_95");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("ASC cursor로 다음 페이지 조회")
        void ASC_다음페이지() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setSortType("ASC");
            request.setCursor("2026-03-04T11:20:00Z_95");
            request.setSize(10);

            List<Wish> wishes = List.of(
                    createActiveWish(98L, "취업 성공!", Instant.parse("2026-03-04T11:40:00Z"))
            );
            when(wishRepository.searchNextPageAsc(eq("취업"),
                    eq(Instant.parse("2026-03-04T11:20:00Z")), eq(95L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== preview & status 테스트 =====

    @Nested
    @DisplayName("preview 변환 규칙")
    class preview_변환 {

        @Test
        @DisplayName("ACTIVE + 30자 이하 → 그대로 표시")
        void ACTIVE_짧은_내용() {
            // given
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createActiveWish(1L, "취업 성공!", time));
            when(wishRepository.searchFirstPageDesc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("취업 성공!");
        }

        @Test
        @DisplayName("ACTIVE + 30자 초과 → 앞 30자 + '...'")
        void ACTIVE_긴_내용_말줄임() {
            // given
            WishSearchRequest request = createRequest("이번");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            String longContent = "이번 프로젝트 꼭 성공하게 해주세요 정말 간절히 원합니다 제발요 부탁합니다";
            List<Wish> wishes = List.of(createActiveWish(1L, longContent, time));
            when(wishRepository.searchFirstPageDesc(eq("이번"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            String preview = result.getItems().get(0).getPreview();
            assertThat(preview).hasSize(33); // 30자 + "..."
            assertThat(preview).endsWith("...");
        }

        @Test
        @DisplayName("HIDDEN → '숨겨진 소원입니다.'")
        void HIDDEN_상태() {
            // given
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.HIDDEN, time));
            when(wishRepository.searchFirstPageDesc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("숨겨진 소원입니다.");
        }

        @Test
        @DisplayName("DELETED → '삭제된 소원입니다.'")
        void DELETED_상태() {
            // given
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.DELETED, time));
            when(wishRepository.searchFirstPageDesc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("삭제된 소원입니다.");
        }

        @Test
        @DisplayName("REPORTED → '신고된 소원입니다.'")
        void REPORTED_상태() {
            // given
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.REPORTED, time));
            when(wishRepository.searchFirstPageDesc(eq("취업"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("신고된 소원입니다.");
        }
    }

    // ===== countryId 필터 =====

    @Nested
    @DisplayName("countryId 필터")
    class countryId_필터 {

        @Test
        @DisplayName("countryId=1 → 해당 국가 소원만 조회")
        void countryId_필터_적용() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setCountryId(1L);

            Country country = new Country();
            ReflectionTestUtils.setField(country, "id", 1L);
            when(countryRepository.findById(1L)).thenReturn(Optional.of(country));

            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createActiveWish(1L, "취업 성공!", time));
            when(wishRepository.searchFirstPageDescWithCountry(eq("취업"), eq(1L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(1);
        }

        @Test
        @DisplayName("countryId=1 + cursor → 국가 필터 + 커서 페이지네이션")
        void countryId_필터_커서_조합() {
            // given
            WishSearchRequest request = createRequest("취업");
            request.setCountryId(1L);
            request.setCursor("2026-03-04T12:00:00Z_101");
            request.setSize(10);

            Country country = new Country();
            ReflectionTestUtils.setField(country, "id", 1L);
            when(countryRepository.findById(1L)).thenReturn(Optional.of(country));

            Instant time = Instant.parse("2026-03-04T11:00:00Z");
            List<Wish> wishes = List.of(createActiveWish(50L, "취업 기원", time));
            when(wishRepository.searchNextPageDescWithCountry(eq("취업"), eq(1L),
                    eq(Instant.parse("2026-03-04T12:00:00Z")), eq(101L), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== 혼합 status 데이터 =====

    @Nested
    @DisplayName("혼합 status 시나리오")
    class 혼합_status {

        @Test
        @DisplayName("ACTIVE, HIDDEN, DELETED, REPORTED 혼합 → 각각 올바른 preview")
        void 다양한_status_preview_검증() {
            // given
            WishSearchRequest request = createRequest("소원");
            request.setSize(10);

            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(
                    createWish(1L, "소원 내용1", WishStatus.ACTIVE, time),
                    createWish(2L, "소원 내용2", WishStatus.HIDDEN, time.minusSeconds(60)),
                    createWish(3L, "소원 내용3", WishStatus.DELETED, time.minusSeconds(120)),
                    createWish(4L, "소원 내용4", WishStatus.REPORTED, time.minusSeconds(180))
            );
            when(wishRepository.searchFirstPageDesc(eq("소원"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(4);
            assertThat(result.getItems().get(0).getPreview()).isEqualTo("소원 내용1");
            assertThat(result.getItems().get(1).getPreview()).isEqualTo("숨겨진 소원입니다.");
            assertThat(result.getItems().get(2).getPreview()).isEqualTo("삭제된 소원입니다.");
            assertThat(result.getItems().get(3).getPreview()).isEqualTo("신고된 소원입니다.");
        }
    }

    // ===== 대량 데이터 =====

    @Nested
    @DisplayName("대량 데이터 시나리오")
    class 대량_데이터 {

        @Test
        @DisplayName("size=50 (최대) → 50건 정확히 반환, hasNext=true")
        void 최대_페이지_사이즈_50건() {
            // given
            WishSearchRequest request = createRequest("소원");
            request.setSize(50);

            Instant baseTime = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = new ArrayList<>();
            for (long i = 1; i <= 51; i++) {
                wishes.add(createActiveWish(i, "소원 내용" + i, baseTime.minusSeconds(i * 60)));
            }
            when(wishRepository.searchFirstPageDesc(eq("소원"), any(Pageable.class)))
                    .thenReturn(wishes);

            // when
            CursorPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            // then
            assertThat(result.getItems()).hasSize(50);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getNextCursor()).isNotNull();
        }

        @Test
        @DisplayName("연속 페이지네이션 시뮬레이션 - 3페이지 순회 (DESC)")
        void 연속_페이지네이션_3페이지() {
            Instant t1 = Instant.parse("2026-03-04T12:00:00Z");
            Instant t2 = Instant.parse("2026-03-04T11:00:00Z");
            Instant t3 = Instant.parse("2026-03-04T10:00:00Z");
            Instant t4 = Instant.parse("2026-03-04T09:00:00Z");
            Instant t5 = Instant.parse("2026-03-04T08:00:00Z");

            // === 1페이지 ===
            WishSearchRequest page1 = createRequest("소원");
            page1.setSize(2);

            when(wishRepository.searchFirstPageDesc(eq("소원"), any(Pageable.class)))
                    .thenReturn(List.of(
                            createActiveWish(5L, "소원5", t1),
                            createActiveWish(4L, "소원4", t2),
                            createActiveWish(3L, "소원3", t3)
                    ));

            CursorPageResponse<WishSummaryResponse> result1 = wishService.searchWishes(page1);
            assertThat(result1.getItems()).hasSize(2);
            assertThat(result1.getNextCursor()).isEqualTo(t2.toString() + "_4");
            assertThat(result1.isHasNext()).isTrue();

            // === 2페이지 ===
            WishSearchRequest page2 = createRequest("소원");
            page2.setSize(2);
            page2.setCursor(result1.getNextCursor());

            when(wishRepository.searchNextPageDesc(eq("소원"), eq(t2), eq(4L), any(Pageable.class)))
                    .thenReturn(List.of(
                            createActiveWish(3L, "소원3", t3),
                            createActiveWish(2L, "소원2", t4),
                            createActiveWish(1L, "소원1", t5)
                    ));

            CursorPageResponse<WishSummaryResponse> result2 = wishService.searchWishes(page2);
            assertThat(result2.getItems()).hasSize(2);
            assertThat(result2.getNextCursor()).isEqualTo(t4.toString() + "_2");
            assertThat(result2.isHasNext()).isTrue();

            // === 3페이지 (마지막) ===
            WishSearchRequest page3 = createRequest("소원");
            page3.setSize(2);
            page3.setCursor(result2.getNextCursor());

            when(wishRepository.searchNextPageDesc(eq("소원"), eq(t4), eq(2L), any(Pageable.class)))
                    .thenReturn(List.of(
                            createActiveWish(1L, "소원1", t5)
                    ));

            CursorPageResponse<WishSummaryResponse> result3 = wishService.searchWishes(page3);
            assertThat(result3.getItems()).hasSize(1);
            assertThat(result3.getNextCursor()).isNull();
            assertThat(result3.isHasNext()).isFalse();
        }
    }
}
