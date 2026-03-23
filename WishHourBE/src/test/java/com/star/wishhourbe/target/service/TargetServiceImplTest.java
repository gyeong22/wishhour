package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.entity.Target;
import com.star.wishhourbe.target.repository.TargetRepository;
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

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("TargetServiceImpl - 소원 대상 검색 서비스")
class TargetServiceImplTest {

    @Mock
    private TargetRepository targetRepository;

    @Mock
    private WishRepository wishRepository;

    @InjectMocks
    private TargetServiceImpl targetService;

    // ===== 헬퍼 메서드 =====

    private Target createTarget(Long id, String name) {
        Target target = new Target();
        ReflectionTestUtils.setField(target, "id", id);
        ReflectionTestUtils.setField(target, "name", name);
        return target;
    }

    private TargetSearchRequest createRequest(String keyword) {
        TargetSearchRequest request = new TargetSearchRequest();
        request.setKeyword(keyword);
        return request;
    }

    private void 에러코드_검증(TargetSearchRequest request, ErrorCode expectedCode) {
        assertThatThrownBy(() -> targetService.searchTargets(request))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode())
                        .isEqualTo(expectedCode));
    }

    // ===== 검증 테스트 =====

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
        @DisplayName("searchField='email' → INVALID_SEARCH_FIELD")
        void searchField_허용범위_벗어남() {
            TargetSearchRequest request = createRequest("발");
            request.setSearchField("email");
            에러코드_검증(request, ErrorCode.INVALID_SEARCH_FIELD);
        }

        @Test
        @DisplayName("sortField='createdAt' → INVALID_SORT_FIELD")
        void sortField_허용범위_벗어남() {
            TargetSearchRequest request = createRequest("발");
            request.setSortField("createdAt");
            에러코드_검증(request, ErrorCode.INVALID_SORT_FIELD);
        }

        @Test
        @DisplayName("sortType='RANDOM' → INVALID_SORT_TYPE")
        void sortType_허용범위_벗어남() {
            TargetSearchRequest request = createRequest("발");
            request.setSortType("RANDOM");
            에러코드_검증(request, ErrorCode.INVALID_SORT_TYPE);
        }

        @Test
        @DisplayName("size=0 → INVALID_SIZE")
        void size_최솟값_미만() {
            TargetSearchRequest request = createRequest("발");
            request.setSize(0);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("size=51 → INVALID_SIZE")
        void size_최댓값_초과() {
            TargetSearchRequest request = createRequest("발");
            request.setSize(51);
            에러코드_검증(request, ErrorCode.INVALID_SIZE);
        }

        @Test
        @DisplayName("page=-1 → INVALID_PAGE")
        void page_음수() {
            TargetSearchRequest request = createRequest("발");
            request.setPage(-1);
            에러코드_검증(request, ErrorCode.INVALID_PAGE);
        }
    }

    // ===== 기본 검색 =====

    @Nested
    @DisplayName("첫 페이지 조회")
    class 첫_페이지_조회 {

        @Test
        @DisplayName("keyword='발', size=2 → 2건 반환, hasNext=true")
        void 결과_있음_다음페이지_있음() {
            TargetSearchRequest request = createRequest("발");
            request.setSize(2);

            List<Target> targets = List.of(
                    createTarget(12L, "발가락"),
                    createTarget(18L, "발전")
            );
            Page<Target> page = new PageImpl<>(targets, PageRequest.of(0, 2), 5);
            when(targetRepository.search(eq("발"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);

            assertThat(result.getContent()).hasSize(2);
            assertThat(result.getContent().get(0).getTargetId()).isEqualTo(12L);
            assertThat(result.getContent().get(0).getName()).isEqualTo("발가락");
            assertThat(result.getContent().get(1).getTargetId()).isEqualTo(18L);
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("keyword='발', size=10 → 2건 반환, hasNext=false")
        void 결과_있음_다음페이지_없음() {
            TargetSearchRequest request = createRequest("발");
            request.setSize(10);

            List<Target> targets = List.of(
                    createTarget(12L, "발가락"),
                    createTarget(18L, "발전")
            );
            Page<Target> page = new PageImpl<>(targets, PageRequest.of(0, 10), 2);
            when(targetRepository.search(eq("발"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);

            assertThat(result.getContent()).hasSize(2);
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("keyword='zzz' → 0건 반환, 빈 응답")
        void 결과_없음() {
            TargetSearchRequest request = createRequest("zzz");
            Page<Target> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);
            when(targetRepository.search(eq("zzz"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);

            assertThat(result.getContent()).isEmpty();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== 페이지네이션 =====

    @Nested
    @DisplayName("오프셋 페이지네이션")
    class 오프셋_페이지네이션 {

//        @Test
//        @DisplayName("2페이지 조회 → page=1 반환")
//        void 2페이지_조회() {
//            TargetSearchRequest request = createRequest("발");
//            request.setPage(1);
//            request.setSize(2);
//
//            List<Target> targets = List.of(createTarget(25L, "발톱"));
//            Page<Target> page = new PageImpl<>(targets, PageRequest.of(1, 2), 3);
//            when(targetRepository.search(eq("발"), any(Pageable.class))).thenReturn(page);
//
//            OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);
//
//            assertThat(result.getPage()).isEqualTo(1);
//            assertThat(result.getTotalElements()).isEqualTo(3);
//            assertThat(result.isHasNext()).isFalse();
//        }
    }

    // ===== 대량 데이터 테스트 =====

    @Nested
    @DisplayName("대량 데이터 시나리오")
    class 대량_데이터 {

        @Test
        @DisplayName("size=50 (최대) → 50건 반환, hasNext=true")
        void 최대_페이지_사이즈_50건() {
            TargetSearchRequest request = createRequest("테스트");
            request.setSize(50);

            List<Target> targets = new ArrayList<>();
            for (long i = 1; i <= 50; i++) {
                targets.add(createTarget(i, "테스트대상" + i));
            }
            Page<Target> page = new PageImpl<>(targets, PageRequest.of(0, 50), 100);
            when(targetRepository.search(eq("테스트"), any(Pageable.class))).thenReturn(page);

            OffsetPageResponse<TargetDto> result = targetService.searchTargets(request);

            assertThat(result.getContent()).hasSize(50);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getTotalElements()).isEqualTo(100);
        }
    }
}