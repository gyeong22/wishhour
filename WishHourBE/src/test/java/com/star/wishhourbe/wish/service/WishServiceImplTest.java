package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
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
        @DisplayName("page=-1 → INVALID_PAGE")
        void page_음수() {
            WishSearchRequest request = createRequest("취업");
            request.setPage(-1);
            에러코드_검증(request, ErrorCode.INVALID_PAGE);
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

    // ===== 기본 검색 =====

    @Nested
    @DisplayName("기본 검색")
    class 기본_검색 {

        @Test
        @DisplayName("keyword='취업', size=2 → 2건 반환, hasNext=true")
        void 결과_있음_다음페이지_있음() {
            WishSearchRequest request = createRequest("취업");
            request.setSize(2);

            Instant time1 = Instant.parse("2026-03-04T12:00:00Z");
            Instant time2 = Instant.parse("2026-03-04T11:40:00Z");
            List<Wish> wishes = List.of(
                    createActiveWish(101L, "취업 성공하게 해주세요", time1),
                    createActiveWish(98L, "올해는 꼭 취업했으면 좋겠어요", time2)
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 2), 5);
            when(wishRepository.search(eq("취업"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).hasSize(2);
            assertThat(result.getContent().get(0).getWishId()).isEqualTo(101L);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getTotalElements()).isEqualTo(5);
        }

        @Test
        @DisplayName("keyword='zzz' → 0건 반환")
        void 결과_없음() {
            WishSearchRequest request = createRequest("zzz");
            Page<Wish> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(wishRepository.search(eq("zzz"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).isEmpty();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("keyword=null → 빈 문자열로 전체 검색 (오류 없음)")
        void keyword_null_전체검색() {
            WishSearchRequest request = createRequest(null);
            Page<Wish> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(wishRepository.search(eq(""), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).isEmpty();
        }

//        @Test
//        @DisplayName("2페이지 조회 시 page=1, totalElements 반환")
//        void 2페이지_조회() {
//            WishSearchRequest request = createRequest("소원");
//            request.setPage(1);
//            request.setSize(5);
//
//            Instant time = Instant.parse("2026-03-04T12:00:00Z");
//            List<Wish> wishes = List.of(createActiveWish(1L, "소원1", time));
//            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(1, 5), 6);
//            when(wishRepository.search(eq("소원"), any(Pageable.class))).thenReturn(page);
//
//            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);
//
//            assertThat(result.getPage()).isEqualTo(1);
//            assertThat(result.getTotalElements()).isEqualTo(6);
//            assertThat(result.isHasNext()).isFalse();
//        }
    }

    // ===== preview & status 테스트 =====

    @Nested
    @DisplayName("preview 변환 규칙")
    class preview_변환 {

        @Test
        @DisplayName("ACTIVE + 50자 이하 → 그대로 표시")
        void ACTIVE_짧은_내용() {
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createActiveWish(1L, "취업 성공!", time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.search(eq("취업"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent().get(0).getPreview()).isEqualTo("취업 성공!");
        }

        @Test
        @DisplayName("ACTIVE + 50자 초과 → 앞 50자 + '...'")
        void ACTIVE_긴_내용_말줄임() {
            WishSearchRequest request = createRequest("이번");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            String longContent = "이번 프로젝트 꼭 성공하게 해주세요 정말 간절히 원합니다 제발요 부탁합니다 꼭 부탁드립니다 정말로";
            assertThat(longContent.length()).isGreaterThan(50);
            List<Wish> wishes = List.of(createActiveWish(1L, longContent, time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.search(eq("이번"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            String preview = result.getContent().get(0).getPreview();
            assertThat(preview).endsWith("...");
            assertThat(preview.length()).isEqualTo(53); // 50자 + "..."
        }

        @Test
        @DisplayName("HIDDEN → '숨겨진 소원입니다.'")
        void HIDDEN_상태() {
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.HIDDEN, time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.search(eq("취업"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent().get(0).getPreview()).isEqualTo("숨겨진 소원입니다.");
        }

        @Test
        @DisplayName("DELETED → '삭제된 소원입니다.'")
        void DELETED_상태() {
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.DELETED, time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.search(eq("취업"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent().get(0).getPreview()).isEqualTo("삭제된 소원입니다.");
        }

        @Test
        @DisplayName("REPORTED → '신고된 소원입니다.'")
        void REPORTED_상태() {
            WishSearchRequest request = createRequest("취업");
            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createWish(1L, "취업 성공!", WishStatus.REPORTED, time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.search(eq("취업"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent().get(0).getPreview()).isEqualTo("신고된 소원입니다.");
        }
    }

    // ===== countryId 필터 =====

    @Nested
    @DisplayName("countryId 필터")
    class countryId_필터 {

        @Test
        @DisplayName("countryId=1 → 해당 국가 소원만 조회")
        void countryId_필터_적용() {
            WishSearchRequest request = createRequest("취업");
            request.setCountryId(1L);

            Country country = new Country();
            ReflectionTestUtils.setField(country, "id", 1L);
            when(countryRepository.findById(1L)).thenReturn(Optional.of(country));

            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(createActiveWish(1L, "취업 성공!", time));
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 1);
            when(wishRepository.searchWithCountry(eq("취업"), eq(1L), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).hasSize(1);
        }
    }

    // ===== 혼합 status 데이터 =====

    @Nested
    @DisplayName("혼합 status 시나리오")
    class 혼합_status {

        @Test
        @DisplayName("ACTIVE, HIDDEN, DELETED, REPORTED 혼합 → 각각 올바른 preview")
        void 다양한_status_preview_검증() {
            WishSearchRequest request = createRequest("소원");
            request.setSize(10);

            Instant time = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = List.of(
                    createWish(1L, "소원 내용1", WishStatus.ACTIVE, time),
                    createWish(2L, "소원 내용2", WishStatus.HIDDEN, time.minusSeconds(60)),
                    createWish(3L, "소원 내용3", WishStatus.DELETED, time.minusSeconds(120)),
                    createWish(4L, "소원 내용4", WishStatus.REPORTED, time.minusSeconds(180))
            );
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 10), 4);
            when(wishRepository.search(eq("소원"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).hasSize(4);
            assertThat(result.getContent().get(0).getPreview()).isEqualTo("소원 내용1");
            assertThat(result.getContent().get(1).getPreview()).isEqualTo("숨겨진 소원입니다.");
            assertThat(result.getContent().get(2).getPreview()).isEqualTo("삭제된 소원입니다.");
            assertThat(result.getContent().get(3).getPreview()).isEqualTo("신고된 소원입니다.");
        }
    }

    // ===== 대량 데이터 =====

    @Nested
    @DisplayName("대량 데이터 시나리오")
    class 대량_데이터 {

        @Test
        @DisplayName("size=50 (최대) → 50건 반환, hasNext=true")
        void 최대_페이지_사이즈_50건() {
            WishSearchRequest request = createRequest("소원");
            request.setSize(50);

            Instant baseTime = Instant.parse("2026-03-04T12:00:00Z");
            List<Wish> wishes = new ArrayList<>();
            for (long i = 1; i <= 50; i++) {
                wishes.add(createActiveWish(i, "소원 내용" + i, baseTime.minusSeconds(i * 60)));
            }
            Page<Wish> page = new PageImpl<>(wishes, PageRequest.of(0, 50), 100);
            when(wishRepository.search(eq("소원"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<WishSummaryResponse> result = wishService.searchWishes(request);

            assertThat(result.getContent()).hasSize(50);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getTotalElements()).isEqualTo(100);
        }
    }
}