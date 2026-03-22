//package com.star.wishhourbe.wish.controller;
//
//import com.star.wishhourbe.common.exception.CustomException;
//import com.star.wishhourbe.common.exception.ErrorCode;
//import com.star.wishhourbe.common.exception.GlobalExceptionHandler;
//import com.star.wishhourbe.common.response.CursorPageResponse;
//import com.star.wishhourbe.common.response.OffsetPageResponse;
//import com.star.wishhourbe.wish.dto.InboxWishDto;
//import com.star.wishhourbe.wish.dto.SentWishDto;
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
//import static org.mockito.ArgumentMatchers.eq;
//import static org.mockito.Mockito.when;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
//import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
//
//@ExtendWith(MockitoExtension.class)
//@DisplayName("UserWishController - 내가 보낸 소원 조회 API")
//class UserWishControllerTest {
//
//    // TODO: 인증 구현 후 테스트에서 @WithMockUser 또는 SecurityContext 설정으로 변경 필요
//
//    @Mock
//    private WishService wishService;
//
//    @InjectMocks
//    private UserWishController userWishController;
//
//    private MockMvc mockMvc;
//
//    private static final String SENT_URL = "/api/v1/users/me/sentWishes";
//    private static final String INBOX_URL = "/api/v1/users/me/inbox";
//
//    @BeforeEach
//    void setUp() {
//        mockMvc = MockMvcBuilders.standaloneSetup(userWishController)
//                .setControllerAdvice(new GlobalExceptionHandler())
//                .build();
//    }
//
//    @Nested
//    @DisplayName("성공 케이스")
//    class 성공 {
//
//        @Test
//        @DisplayName("전체 조회 → 2건 반환, hasNext=true")
//        void 전체_조회_결과_있음() throws Exception {
//            // given
//            List<SentWishDto> items = List.of(
//                    new SentWishDto(202L, 82L, "프로젝트 성공!", "ACTIVE", Instant.parse("2026-03-04T12:30:00Z")),
//                    new SentWishDto(201L, 82L, "건강하게 해주세요", "ACTIVE", Instant.parse("2026-03-04T12:00:00Z"))
//            );
//            CursorPageResponse<SentWishDto> response = CursorPageResponse.of(items, "2026-03-04T12:00:00Z_201", true);
//            when(wishService.searchSentWishes(eq(45L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45")
//                            .param("size", "10"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.success").value(true))
//                    .andExpect(jsonPath("$.message").value("내가 보낸 소원 조회 성공"))
//                    .andExpect(jsonPath("$.data.items.length()").value(2))
//                    .andExpect(jsonPath("$.data.items[0].wishId").value(202))
//                    .andExpect(jsonPath("$.data.items[0].content").value("프로젝트 성공!"))
//                    .andExpect(jsonPath("$.data.items[0].status").value("ACTIVE"))
//                    .andExpect(jsonPath("$.data.nextCursor").value("2026-03-04T12:00:00Z_201"))
//                    .andExpect(jsonPath("$.data.hasNext").value(true))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("keyword='프로젝트' 검색 → 1건 반환")
//        void keyword_검색() throws Exception {
//            // given
//            List<SentWishDto> items = List.of(
//                    new SentWishDto(202L, 82L, "프로젝트 성공!", "ACTIVE", Instant.parse("2026-03-04T12:30:00Z"))
//            );
//            CursorPageResponse<SentWishDto> response = CursorPageResponse.of(items, null, false);
//            when(wishService.searchSentWishes(eq(45L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45")
//                            .param("keyword", "프로젝트"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.items.length()").value(1))
//                    .andExpect(jsonPath("$.data.hasNext").value(false))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("결과 없음 → 빈 배열")
//        void 결과_없음() throws Exception {
//            // given
//            CursorPageResponse<SentWishDto> response = CursorPageResponse.of(List.of(), null, false);
//            when(wishService.searchSentWishes(eq(45L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.items").isEmpty())
//                    .andExpect(jsonPath("$.data.hasNext").value(false))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("HIDDEN 상태 소원도 content 전문 노출")
//        void HIDDEN_전문_노출() throws Exception {
//            // given
//            List<SentWishDto> items = List.of(
//                    new SentWishDto(1L, 82L, "숨겨졌지만 보이는 내용", "HIDDEN", Instant.parse("2026-03-04T12:00:00Z"))
//            );
//            CursorPageResponse<SentWishDto> response = CursorPageResponse.of(items, null, false);
//            when(wishService.searchSentWishes(eq(45L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.items[0].content").value("숨겨졌지만 보이는 내용"))
//                    .andExpect(jsonPath("$.data.items[0].status").value("HIDDEN"))
//                    .andDo(print());
//        }
//    }
//
//    @Nested
//    @DisplayName("실패 케이스")
//    class 실패 {
//
//        @Test
//        @DisplayName("잘못된 cursor → INVALID_CURSOR")
//        void cursor_형식_오류() throws Exception {
//            // given
//            when(wishService.searchSentWishes(eq(45L), any()))
//                    .thenThrow(new CustomException(ErrorCode.INVALID_CURSOR));
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45")
//                            .param("cursor", "invalid"))
//                    .andExpect(status().isBadRequest())
//                    .andExpect(jsonPath("$.code").value("INVALID_CURSOR"))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("잘못된 sortField → INVALID_SORT_FIELD")
//        void sortField_오류() throws Exception {
//            // given
//            when(wishService.searchSentWishes(eq(45L), any()))
//                    .thenThrow(new CustomException(ErrorCode.INVALID_SORT_FIELD));
//
//            // when & then
//            mockMvc.perform(get(SENT_URL)
//                            .param("userId", "45")
//                            .param("sortField", "name"))
//                    .andExpect(status().isBadRequest())
//                    .andExpect(jsonPath("$.code").value("INVALID_SORT_FIELD"))
//                    .andDo(print());
//        }
//    }
//
//    // ===== 나에게 온 소원 (inbox) =====
//
//    @Nested
//    @DisplayName("받은 소원 조회 - 성공")
//    class inbox_성공 {
//
//        @Test
//        @DisplayName("기본 조회 → 2건, totalElements=25, hasNext=true")
//        void 기본_조회() throws Exception {
//            // given
//            List<InboxWishDto> content = List.of(
//                    new InboxWishDto(201L, 82L, "프로젝트 잘 되게 해주세요!", Instant.parse("2026-03-04T12:30:00Z")),
//                    new InboxWishDto(198L, 82L, "올해는 꼭 건강했으면 좋겠어요", Instant.parse("2026-03-04T11:20:00Z"))
//            );
//            OffsetPageResponse<InboxWishDto> response = new OffsetPageResponse<>(content, 0, 10, 25, 3, true);
//            when(wishService.searchInboxWishes(eq(10L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(INBOX_URL)
//                            .param("userId", "10"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.success").value(true))
//                    .andExpect(jsonPath("$.message").value("받은 소원 조회 성공"))
//                    .andExpect(jsonPath("$.data.content.length()").value(2))
//                    .andExpect(jsonPath("$.data.content[0].wishId").value(201))
//                    .andExpect(jsonPath("$.data.content[0].preview").value("프로젝트 잘 되게 해주세요!"))
//                    .andExpect(jsonPath("$.data.page").value(0))
//                    .andExpect(jsonPath("$.data.size").value(10))
//                    .andExpect(jsonPath("$.data.totalElements").value(25))
//                    .andExpect(jsonPath("$.data.totalPages").value(3))
//                    .andExpect(jsonPath("$.data.hasNext").value(true))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("keyword='프로젝트' 검색")
//        void keyword_검색() throws Exception {
//            // given
//            List<InboxWishDto> content = List.of(
//                    new InboxWishDto(201L, 82L, "프로젝트 잘 되게 해주세요!", Instant.parse("2026-03-04T12:30:00Z"))
//            );
//            OffsetPageResponse<InboxWishDto> response = new OffsetPageResponse<>(content, 0, 10, 1, 1, false);
//            when(wishService.searchInboxWishes(eq(10L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(INBOX_URL)
//                            .param("userId", "10")
//                            .param("keyword", "프로젝트"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.content.length()").value(1))
//                    .andExpect(jsonPath("$.data.totalElements").value(1))
//                    .andExpect(jsonPath("$.data.hasNext").value(false))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("결과 없음 → 빈 배열")
//        void 결과_없음() throws Exception {
//            // given
//            OffsetPageResponse<InboxWishDto> response = new OffsetPageResponse<>(List.of(), 0, 10, 0, 0, false);
//            when(wishService.searchInboxWishes(eq(10L), any())).thenReturn(response);
//
//            // when & then
//            mockMvc.perform(get(INBOX_URL)
//                            .param("userId", "10"))
//                    .andExpect(status().isOk())
//                    .andExpect(jsonPath("$.data.content").isEmpty())
//                    .andExpect(jsonPath("$.data.totalElements").value(0))
//                    .andDo(print());
//        }
//    }
//
//    @Nested
//    @DisplayName("받은 소원 조회 - 실패")
//    class inbox_실패 {
//
//        @Test
//        @DisplayName("page=-1 → INVALID_PAGE")
//        void page_음수() throws Exception {
//            // given
//            when(wishService.searchInboxWishes(eq(10L), any()))
//                    .thenThrow(new CustomException(ErrorCode.INVALID_PAGE));
//
//            // when & then
//            mockMvc.perform(get(INBOX_URL)
//                            .param("userId", "10")
//                            .param("page", "-1"))
//                    .andExpect(status().isBadRequest())
//                    .andExpect(jsonPath("$.code").value("INVALID_PAGE"))
//                    .andDo(print());
//        }
//
//        @Test
//        @DisplayName("sortType='RANDOM' → INVALID_SORT_TYPE")
//        void sortType_오류() throws Exception {
//            // given
//            when(wishService.searchInboxWishes(eq(10L), any()))
//                    .thenThrow(new CustomException(ErrorCode.INVALID_SORT_TYPE));
//
//            // when & then
//            mockMvc.perform(get(INBOX_URL)
//                            .param("userId", "10")
//                            .param("sortType", "RANDOM"))
//                    .andExpect(status().isBadRequest())
//                    .andExpect(jsonPath("$.code").value("INVALID_SORT_TYPE"))
//                    .andDo(print());
//        }
//    }
//}
