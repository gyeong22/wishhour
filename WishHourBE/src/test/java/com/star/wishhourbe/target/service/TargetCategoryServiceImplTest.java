package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.target.repository.TargetRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("TargetCategoryServiceImpl")
class TargetCategoryServiceImplTest {

    @Mock
    private TargetRepository targetRepository;

    @InjectMocks
    private TargetCategoryServiceImpl targetCategoryService;

    @Test
    @DisplayName("targetId로 categoryCode를 정상 조회한다")
    void getCategoryCodeByRecipientTargetId_success() {
        when(targetRepository.findCategoryCodeByTargetId(1L)).thenReturn(Optional.of("NATURE"));

        String result = targetCategoryService.getCategoryCodeByRecipientTargetId(1L);

        assertThat(result).isEqualTo("NATURE");
    }

    @Test
    @DisplayName("존재하지 않는 targetId 조회 시 TARGET_NOT_FOUND 예외")
    void getCategoryCodeByRecipientTargetId_targetNotFound() {
        when(targetRepository.findCategoryCodeByTargetId(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> targetCategoryService.getCategoryCodeByRecipientTargetId(999L))
                .isInstanceOf(CustomException.class)
                .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_NOT_FOUND));
    }
}
