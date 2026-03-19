//package com.star.wishhourbe.target.service;
//
//import com.star.wishhourbe.common.exception.CustomException;
//import com.star.wishhourbe.common.exception.ErrorCode;
//import com.star.wishhourbe.target.dto.TargetDto;
//import com.star.wishhourbe.target.entity.Target;
//import com.star.wishhourbe.target.repository.TargetRepository;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Nested;
//import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import org.mockito.junit.jupiter.MockitoExtension;
//import org.springframework.test.util.ReflectionTestUtils;
//
//import java.util.List;
//import java.util.Optional;
//
//import static org.assertj.core.api.Assertions.assertThat;
//import static org.assertj.core.api.Assertions.assertThatThrownBy;
//import static org.mockito.Mockito.when;
//
//@ExtendWith(MockitoExtension.class)
//@DisplayName("TargetCategoryServiceImpl")
//class TargetCategoryServiceImplTest {
//
//    @Mock
//    private TargetRepository targetRepository;
//
//    @InjectMocks
//    private TargetCategoryServiceImpl targetCategoryService;
//
//    @Test
//    @DisplayName("targetId로 categoryCode를 정상 조회한다")
//    void getCategoryCodeByRecipientTargetId_success() {
//        when(targetRepository.findCategoryCodeByTargetId(1L)).thenReturn(Optional.of("NATURE"));
//
//        String result = targetCategoryService.getCategoryCodeByRecipientTargetId(1L);
//
//        assertThat(result).isEqualTo("NATURE");
//    }
//
//    @Test
//    @DisplayName("존재하지 않는 targetId 조회 시 TARGET_NOT_FOUND 예외")
//    void getCategoryCodeByRecipientTargetId_targetNotFound() {
//        when(targetRepository.findCategoryCodeByTargetId(999L)).thenReturn(Optional.empty());
//
//        assertThatThrownBy(() -> targetCategoryService.getCategoryCodeByRecipientTargetId(999L))
//                .isInstanceOf(CustomException.class)
//                .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_NOT_FOUND));
//    }
//
//    @Nested
//    @DisplayName("카테고리 코드 기반 타겟 조회")
//    class GetTargetsByCategoryCode {
//
//        private Target target(Long id, String name, String categoryCode) {
//            Target target = Target.of(name);
//            ReflectionTestUtils.setField(target, "id", id);
//            ReflectionTestUtils.setField(target, "categoryCode", categoryCode);
//            return target;
//        }
//
//        @Test
//        @DisplayName("카테고리 코드로 타겟 목록을 조회한다")
//        void getTargetsByCategoryCode_success() {
//            when(targetRepository.findAllByCategoryCodeOrderByNameAscIdAsc("NATURE"))
//                    .thenReturn(List.of(
//                            target(1L, "나무", "NATURE"),
//                            target(2L, "바다", "NATURE")
//                    ));
//
//            List<TargetDto> result = targetCategoryService.getTargetsByCategoryCode("NATURE");
//
//            assertThat(result).hasSize(2);
//            assertThat(result.get(0).getTargetId()).isEqualTo(1L);
//            assertThat(result.get(0).getName()).isEqualTo("나무");
//            assertThat(result.get(1).getTargetId()).isEqualTo(2L);
//            assertThat(result.get(1).getName()).isEqualTo("바다");
//        }
//
//        @Test
//        @DisplayName("카테고리 코드가 공백이면 INVALID_INPUT 예외")
//        void getTargetsByCategoryCode_invalidInput() {
//            assertThatThrownBy(() -> targetCategoryService.getTargetsByCategoryCode(" "))
//                    .isInstanceOf(CustomException.class)
//                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT));
//        }
//
//        @Test
//        @DisplayName("조회 결과가 없으면 빈 리스트를 반환한다")
//        void getTargetsByCategoryCode_empty() {
//            when(targetRepository.findAllByCategoryCodeOrderByNameAscIdAsc("UNKNOWN"))
//                    .thenReturn(List.of());
//
//            List<TargetDto> result = targetCategoryService.getTargetsByCategoryCode("UNKNOWN");
//
//            assertThat(result).isEmpty();
//        }
//    }
//}
