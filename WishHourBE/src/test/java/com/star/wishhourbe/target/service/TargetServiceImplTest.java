package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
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
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.LongStream;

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
        @DisplayName("cursor='invalidcursor' (언더스코어 없음) → INVALID_CURSOR")
        void cursor_형식_오류_언더스코어_없음() {
            TargetSearchRequest request = createRequest("발");
            request.setCursor("invalidcursor");
            에러코드_검증(request, ErrorCode.INVALID_CURSOR);
        }

        @Test
        @DisplayName("cursor='발가락_abc' (id가 숫자 아님) → INVALID_CURSOR")
        void cursor_형식_오류_id가_숫자가_아님() {
            TargetSearchRequest request = createRequest("발");
            request.setCursor("발가락_abc");
            에러코드_검증(request, ErrorCode.INVALID_CURSOR);
        }
    }

    // ===== 첫 페이지 조회 =====

    @Nested
    @DisplayName("첫 페이지 조회 (cursor 없음)")
    class 첫_페이지_조회 {

        @Test
        @DisplayName("keyword='발', size=2 → 2건 반환, nextCursor='발전_18', hasNext=true")
        void 결과_있음_다음페이지_있음() {
            // given
            TargetSearchRequest request = createRequest("발");
            request.setSize(2);

            List<Target> targets = List.of(
                    createTarget(12L, "발가락"),
                    createTarget(18L, "발전"),
                    createTarget(25L, "발톱")  // size+1 → hasNext 판별용
            );
            when(targetRepository.searchFirstPageAsc(eq("발"), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getTargetId()).isEqualTo(12L);
            assertThat(result.getItems().get(0).getName()).isEqualTo("발가락");
            assertThat(result.getItems().get(1).getTargetId()).isEqualTo(18L);
            assertThat(result.getItems().get(1).getName()).isEqualTo("발전");
            assertThat(result.getNextCursor()).isEqualTo("발전_18");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("keyword='발', size=10 → 2건 반환, nextCursor=null, hasNext=false")
        void 결과_있음_다음페이지_없음() {
            // given
            TargetSearchRequest request = createRequest("발");
            request.setSize(10);

            List<Target> targets = List.of(
                    createTarget(12L, "발가락"),
                    createTarget(18L, "발전")
            );
            when(targetRepository.searchFirstPageAsc(eq("발"), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("keyword='zzz' → 0건 반환, 빈 응답")
        void 결과_없음() {
            // given
            TargetSearchRequest request = createRequest("zzz");
            when(targetRepository.searchFirstPageAsc(eq("zzz"), any(Pageable.class)))
                    .thenReturn(List.of());

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).isEmpty();
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }
    }

    // ===== 커서 기반 다음 페이지 조회 =====

    @Nested
    @DisplayName("다음 페이지 조회 (cursor 있음)")
    class 다음_페이지_조회 {

        @Test
        @DisplayName("cursor='발가락_18', ASC → 다음 2건 반환, hasNext=true")
        void ASC_다음페이지_있음() {
            // given
            TargetSearchRequest request = createRequest("발");
            request.setCursor("발가락_18");
            request.setSize(2);

            List<Target> targets = List.of(
                    createTarget(25L, "발톱"),
                    createTarget(30L, "발판"),
                    createTarget(35L, "발효")
            );
            when(targetRepository.searchNextPageAsc(eq("발"), eq("발가락"), eq(18L), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getName()).isEqualTo("발톱");
            assertThat(result.getItems().get(1).getName()).isEqualTo("발판");
            assertThat(result.getNextCursor()).isEqualTo("발판_30");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("cursor='발전_18', DESC → 1건 반환, hasNext=false (마지막 페이지)")
        void DESC_마지막페이지() {
            // given
            TargetSearchRequest request = createRequest("발");
            request.setCursor("발전_18");
            request.setSize(2);
            request.setSortType("DESC");

            List<Target> targets = List.of(createTarget(12L, "발가락"));
            when(targetRepository.searchNextPageDesc(eq("발"), eq("발전"), eq(18L), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getNextCursor()).isNull();
            assertThat(result.isHasNext()).isFalse();
        }

        @Test
        @DisplayName("cursor='발_가락_18' (이름에 언더스코어 포함) → lastIndexOf로 올바르게 파싱")
        void 언더스코어_포함_커서_파싱() {
            // given
            TargetSearchRequest request = createRequest("발");
            request.setCursor("발_가락_18");
            request.setSize(10);

            when(targetRepository.searchNextPageAsc(eq("발"), eq("발_가락"), eq(18L), any(Pageable.class)))
                    .thenReturn(List.of());

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).isEmpty();
        }
    }

    // ===== 대량 데이터 테스트 =====

    @Nested
    @DisplayName("대량 데이터 시나리오")
    class 대량_데이터 {

        @Test
        @DisplayName("size=50 (최대) → 50건 정확히 반환, hasNext=true")
        void 최대_페이지_사이즈_50건() {
            // given
            TargetSearchRequest request = createRequest("테스트");
            request.setSize(50);

            // 51건 생성 (size+1로 hasNext 판별)
            List<Target> targets = new ArrayList<>();
            for (long i = 1; i <= 51; i++) {
                targets.add(createTarget(i, "테스트대상" + i));
            }
            when(targetRepository.searchFirstPageAsc(eq("테스트"), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then
            assertThat(result.getItems()).hasSize(50);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getNextCursor()).isEqualTo("테스트대상50_50");
        }

        @Test
        @DisplayName("동일 이름 대량 데이터 → 타이브레이커(id)로 커서 구분")
        void 동일이름_타이브레이커_검증() {
            // given: "나무"라는 이름이 여러 건 존재
            TargetSearchRequest request = createRequest("나무");
            request.setCursor("나무_100");
            request.setSize(3);

            List<Target> targets = List.of(
                    createTarget(101L, "나무"),
                    createTarget(102L, "나무"),
                    createTarget(103L, "나무"),
                    createTarget(104L, "나무")  // hasNext 판별용
            );
            when(targetRepository.searchNextPageAsc(eq("나무"), eq("나무"), eq(100L), any(Pageable.class)))
                    .thenReturn(targets);

            // when
            CursorPageResponse<TargetDto> result = targetService.searchTargets(request);

            // then: 이름이 모두 "나무"이므로 id로 구분
            assertThat(result.getItems()).hasSize(3);
            assertThat(result.getItems().get(0).getTargetId()).isEqualTo(101L);
            assertThat(result.getItems().get(1).getTargetId()).isEqualTo(102L);
            assertThat(result.getItems().get(2).getTargetId()).isEqualTo(103L);
            assertThat(result.getNextCursor()).isEqualTo("나무_103");
            assertThat(result.isHasNext()).isTrue();
        }

        @Test
        @DisplayName("연속 페이지네이션 시뮬레이션 - 3페이지 순회")
        void 연속_페이지네이션_3페이지() {
            // === 1페이지 ===
            TargetSearchRequest page1Request = createRequest("발");
            page1Request.setSize(2);

            when(targetRepository.searchFirstPageAsc(eq("발"), any(Pageable.class)))
                    .thenReturn(List.of(
                            createTarget(1L, "발가락"),
                            createTarget(2L, "발견"),
                            createTarget(3L, "발걸음")
                    ));

            CursorPageResponse<TargetDto> page1 = targetService.searchTargets(page1Request);

            assertThat(page1.getItems()).hasSize(2);
            assertThat(page1.getNextCursor()).isEqualTo("발견_2");
            assertThat(page1.isHasNext()).isTrue();

            // === 2페이지 ===
            TargetSearchRequest page2Request = createRequest("발");
            page2Request.setSize(2);
            page2Request.setCursor(page1.getNextCursor());  // "발견_2"

            when(targetRepository.searchNextPageAsc(eq("발"), eq("발견"), eq(2L), any(Pageable.class)))
                    .thenReturn(List.of(
                            createTarget(3L, "발걸음"),
                            createTarget(4L, "발전"),
                            createTarget(5L, "발톱")
                    ));

            CursorPageResponse<TargetDto> page2 = targetService.searchTargets(page2Request);

            assertThat(page2.getItems()).hasSize(2);
            assertThat(page2.getNextCursor()).isEqualTo("발전_4");
            assertThat(page2.isHasNext()).isTrue();

            // === 3페이지 (마지막) ===
            TargetSearchRequest page3Request = createRequest("발");
            page3Request.setSize(2);
            page3Request.setCursor(page2.getNextCursor());  // "발전_4"

            when(targetRepository.searchNextPageAsc(eq("발"), eq("발전"), eq(4L), any(Pageable.class)))
                    .thenReturn(List.of(
                            createTarget(5L, "발톱")
                    ));

            CursorPageResponse<TargetDto> page3 = targetService.searchTargets(page3Request);

            assertThat(page3.getItems()).hasSize(1);
            assertThat(page3.getNextCursor()).isNull();
            assertThat(page3.isHasNext()).isFalse();
        }
    }
}
