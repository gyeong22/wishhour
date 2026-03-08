package com.star.wishhourbe.target.controller;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.exception.GlobalExceptionHandler;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.service.TargetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("TargetController - 소원 대상 검색 API")
class TargetControllerTest {

    // TODO 현재 엘라스틱서치를 이용한 TargetAlias 자동완성 기능을 구현하지 않은 상태로, 이후 타겟 다건조회 관련 테스트 전반 수정 필요

    @Mock
    private TargetService targetService;

    @InjectMocks
    private TargetController targetController;

    private MockMvc mockMvc;

    private static final String URL = "/api/v1/wishes/targets";

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(targetController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Nested
    @DisplayName("성공 케이스")
    class 성공 {

        @Test
        @DisplayName("keyword='발' 검색 → 2건 반환, 다음 페이지 있음")
        void 검색_결과_있음_다음페이지_있음() throws Exception {
            // given
            List<TargetDto> items = List.of(
                    new TargetDto(12L, "발가락"),
                    new TargetDto(18L, "발전")
            );
            CursorPageResponse<TargetDto> response = CursorPageResponse.of(items, "발전_18", true);
            when(targetService.searchTargets(any())).thenReturn(response);

            // when & then
            mockMvc.perform(get(URL)
                            .param("keyword", "발")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.code").value("SUCCESS"))
                    .andExpect(jsonPath("$.message").value("소원 대상 검색 성공"))
                    .andExpect(jsonPath("$.data.items.length()").value(2))
                    .andExpect(jsonPath("$.data.items[0].targetId").value(12))
                    .andExpect(jsonPath("$.data.items[0].name").value("발가락"))
                    .andExpect(jsonPath("$.data.items[1].targetId").value(18))
                    .andExpect(jsonPath("$.data.items[1].name").value("발전"))
                    .andExpect(jsonPath("$.data.nextCursor").value("발전_18"))
                    .andExpect(jsonPath("$.data.hasNext").value(true))
                    .andDo(print());
        }

        @Test
        @DisplayName("keyword='zzz' 검색 → 0건 반환, 다음 페이지 없음")
        void 검색_결과_없음() throws Exception {
            // given
            CursorPageResponse<TargetDto> response = CursorPageResponse.of(List.of(), null, false);
            when(targetService.searchTargets(any())).thenReturn(response);

            // when & then
            mockMvc.perform(get(URL)
                            .param("keyword", "zzz"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.items").isEmpty())
                    .andExpect(jsonPath("$.data.nextCursor").doesNotExist())
                    .andExpect(jsonPath("$.data.hasNext").value(false))
                    .andDo(print());
        }

        @Test
        @DisplayName("cursor='발전_18'로 다음 페이지 조회 → 1건 반환, 마지막 페이지")
        void 커서_기반_다음페이지_조회() throws Exception {
            // given
            List<TargetDto> items = List.of(new TargetDto(25L, "발톱"));
            CursorPageResponse<TargetDto> response = CursorPageResponse.of(items, null, false);
            when(targetService.searchTargets(any())).thenReturn(response);

            // when & then
            mockMvc.perform(get(URL)
                            .param("keyword", "발")
                            .param("cursor", "발전_18")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.items.length()").value(1))
                    .andExpect(jsonPath("$.data.items[0].targetId").value(25))
                    .andExpect(jsonPath("$.data.items[0].name").value("발톱"))
                    .andExpect(jsonPath("$.data.hasNext").value(false))
                    .andDo(print());
        }
    }

    @Nested
    @DisplayName("실패 케이스 - 400 Bad Request")
    class 실패 {

        @Test
        @DisplayName("keyword 누락 → INVALID_KEYWORD")
        void keyword_누락() throws Exception {
            // given
            when(targetService.searchTargets(any()))
                    .thenThrow(new CustomException(ErrorCode.INVALID_KEYWORD));

            // when & then
            mockMvc.perform(get(URL))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false))
                    .andExpect(jsonPath("$.code").value("INVALID_KEYWORD"))
                    .andExpect(jsonPath("$.message").value("검색 키워드는 필수입니다."))
                    .andDo(print());
        }

        @Test
        @DisplayName("cursor='invalid' → INVALID_CURSOR")
        void cursor_형식_오류() throws Exception {
            // given
            when(targetService.searchTargets(any()))
                    .thenThrow(new CustomException(ErrorCode.INVALID_CURSOR));

            // when & then
            mockMvc.perform(get(URL)
                            .param("keyword", "발")
                            .param("cursor", "invalid"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false))
                    .andExpect(jsonPath("$.code").value("INVALID_CURSOR"))
                    .andExpect(jsonPath("$.message").value("커서 형식이 올바르지 않습니다."))
                    .andDo(print());
        }
    }
}
