//package com.star.wishhourbe.wish.controller;
//
//import com.star.wishhourbe.common.exception.CustomException;
//import com.star.wishhourbe.common.exception.ErrorCode;
//import com.star.wishhourbe.common.exception.GlobalExceptionHandler;
//import com.star.wishhourbe.common.response.CursorPageResponse;
//import com.star.wishhourbe.wish.dto.WishDto;
//import com.star.wishhourbe.wish.dto.WishSummaryResponse;
//import com.star.wishhourbe.wish.service.WishService;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Nested;
//import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import org.mockito.junit.jupiter.MockitoExtension;
//import org.springframework.test.web.servlet.MockMvc;
//import org.springframework.test.web.servlet.setup.MockMvcBuilders;
//
//import java.time.Instant;
//import java.util.List;
//
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.Mockito.when;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
//import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
//
//@ExtendWith(MockitoExtension.class)
//@DisplayName("WishController - 소원 검색 API")
//class WishControllerTest {
//
//    @Mock
//    private WishService wishService;
//
//    @InjectMocks
//    private WishController wishController;
//
//    private MockMvc mockMvc;
//
//    private static final String URL = "/api/v1/wishes";
//
//    @BeforeEach
//    void setUp() {
//        mockMvc = MockMvcBuilders.standaloneSetup(wishController)
//                .setControllerAdvice(new GlobalExceptionHandler())
//                .build();
//    }
//
//    @Nested
//    @DisplayName("성공 케이스")
//    class 성공 {
//
//        @Test
//        @DisplayName("keyword='취업' 검색 → 2건 반환, hasNext=true")
//        void 검색_결과_있음() throws Exception {
//            // given
//            List<WishSummaryResponse> items = List.of(
//                    new WishSummaryResponse(101L, "취업 성공하게 해주세요", Instant.parse("2026-03-04T12:00:00Z")),
//                    new WishSummaryResponse(98L, "올해는 꼭 취업했으면 좋겠어요", Instant.parse("2026-03-04T11:40:00Z"))
//            );
//            CursorPageResponse<WishSummaryResponse> response = CursorPageResponse.of(items, "2026-03-04T11:40:00Z_98", true);
//            when(wishService.searchWishes(any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(URL)
//                            .param("keyword", "취업")
//                            .param("size", "10")
//                            .param("sortField", "createdAt")
//                            .param("sortType", "DESC"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.success").value(true))
//                    .andExpect(jsonPath("$.message").value("소원 검색 성공"))
//                    .andExpect(jsonPath("$.data.items.length()").value(2))
//                    .andExpect(jsonPath("$.data.items[0].wishId").value(101))
//                    .andExpect(jsonPath("$.data.items[0].preview").value("취업 성공하게 해주세요"))
//                    .andExpect(jsonPath("$.data.nextCursor").value("2026-03-04T11:40:00Z_98"))
//                    .andExpect(jsonPath("$.data.hasNext").value(true))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("결과 없음 → 빈 배열, hasNext=false")
//        void 검색_결과_없음() throws Exception {
//            // given
//            CursorPageResponse<WishDto> response = CursorPageResponse.of(List.of(), null, false);
//            when(wishService.searchWishes(any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(URL)
//                            .param("keyword", "zzz"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.items").isEmpty())
//                    .andExpect(jsonPath("$.data.hasNext").value(false))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("HIDDEN 상태 소원 → preview='숨겨진 소원입니다.'")
//        void HIDDEN_상태_preview() throws Exception {
//            // given
//            List<WishDto> items = List.of(
//                    new WishDto(1L, "숨겨진 소원입니다.", Instant.parse("2026-03-04T12:00:00Z"))
//            );
//            CursorPageResponse<WishDto> response = CursorPageResponse.of(items, null, false);
//            when(wishService.searchWishes(any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(URL).param("keyword", "취업"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.items[0].preview").value("숨겨진 소원입니다."))
//                    .andDo(print());
//        }
//    }
//
//    @Nested
//    @DisplayName("실패 케이스")
//    class 실패 {
//
//        @Test
//        @DisplayName("keyword 누락 → INVALID_KEYWORD")
//        void keyword_누락() throws Exception {
//            // given
//            when(wishService.searchWishes(any()))
//                    .thenThrow(new CustomException(ErrorCode.INVALID_KEYWORD));
//
//            // when & then
//            mockMvc.perform(get(URL))
//                    .andExpect(status().isBadRequest())
//                    .andExpect(jsonPath("$.success").value(false))
//                    .andExpect(jsonPath("$.code").value("INVALID_KEYWORD"))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("countryId=999 → COUNTRY_NOT_FOUND")
//        void countryId_존재하지_않음() throws Exception {
//            // given
//            when(wishService.searchWishes(any()))
//                    .thenThrow(new CustomException(ErrorCode.COUNTRY_NOT_FOUND));
//
//            // when & then
//            mockMvc.perform(get(URL)
//                            .param("keyword", "취업")
//                            .param("countryId", "999"))
//                    .andExpect(status().isNotFound())
//                    .andExpect(jsonPath("$.code").value("COUNTRY_NOT_FOUND"))
//                    .andDo(print());
//        }
//    }
//}
