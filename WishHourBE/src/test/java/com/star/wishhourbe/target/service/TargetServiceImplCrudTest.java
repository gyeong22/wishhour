package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.target.dto.TargetCreateRequest;
import com.star.wishhourbe.target.dto.TargetDetailResponse;
import com.star.wishhourbe.target.dto.TargetUpdateRequest;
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
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("TargetServiceImpl - CRUD")
class TargetServiceImplCrudTest {

    @Mock
    private TargetRepository targetRepository;

    @Mock
    private WishRepository wishRepository;

    @InjectMocks
    private TargetServiceImpl targetService;

    private Target target(Long id, String name) {
        Target target = Target.of(name);
        ReflectionTestUtils.setField(target, "id", id);
        return target;
    }

    @Nested
    class Create {

        @Test
        void create_success() {
            TargetCreateRequest request = new TargetCreateRequest();
            request.setName("  나무  ");

            when(targetRepository.existsByName("나무")).thenReturn(false);
            when(targetRepository.save(any(Target.class))).thenAnswer(invocation -> {
                Target saved = invocation.getArgument(0);
                ReflectionTestUtils.setField(saved, "id", 10L);
                return saved;
            });

            Long createdId = targetService.createTarget(request);

            assertThat(createdId).isEqualTo(10L);
            verify(targetRepository).existsByName("나무");
        }

        @Test
        void create_duplicated() {
            TargetCreateRequest request = new TargetCreateRequest();
            request.setName("나무");

            when(targetRepository.existsByName("나무")).thenReturn(true);

            assertThatThrownBy(() -> targetService.createTarget(request))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.DUPLICATED_TARGET));
        }
    }

    @Nested
    class Read {

        @Test
        void get_success() {
            when(targetRepository.findById(1L)).thenReturn(Optional.of(target(1L, "바다")));

            TargetDetailResponse result = targetService.getTarget(1L);

            assertThat(result.getTargetId()).isEqualTo(1L);
            assertThat(result.getName()).isEqualTo("바다");
        }

        @Test
        void get_not_found() {
            when(targetRepository.findById(1L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> targetService.getTarget(1L))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_NOT_FOUND));
        }
    }

    @Nested
    class Update {

        @Test
        void update_success() {
            Target target = target(2L, "하늘");
            TargetUpdateRequest request = new TargetUpdateRequest();
            request.setName("  밤하늘 ");

            when(targetRepository.findById(2L)).thenReturn(Optional.of(target));
            when(targetRepository.existsByName("밤하늘")).thenReturn(false);

            TargetDetailResponse result = targetService.updateTarget(2L, request);

            assertThat(result.getName()).isEqualTo("밤하늘");
            assertThat(target.getName()).isEqualTo("밤하늘");
            verify(targetRepository).existsByName("밤하늘");
        }

        @Test
        void update_same_name_skips_duplicate_check() {
            Target target = target(2L, "하늘");
            TargetUpdateRequest request = new TargetUpdateRequest();
            request.setName(" 하늘 ");

            when(targetRepository.findById(2L)).thenReturn(Optional.of(target));

            TargetDetailResponse result = targetService.updateTarget(2L, request);

            assertThat(result.getName()).isEqualTo("하늘");
            verify(targetRepository, never()).existsByName(any());
        }

        @Test
        void update_duplicated() {
            Target target = target(2L, "하늘");
            TargetUpdateRequest request = new TargetUpdateRequest();
            request.setName("별");

            when(targetRepository.findById(2L)).thenReturn(Optional.of(target));
            when(targetRepository.existsByName("별")).thenReturn(true);

            assertThatThrownBy(() -> targetService.updateTarget(2L, request))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.DUPLICATED_TARGET));
        }
    }

    @Nested
    class Delete {

        @Test
        void delete_success() {
            Target target = target(3L, "바람");
            when(targetRepository.findById(3L)).thenReturn(Optional.of(target));
            when(wishRepository.existsByRecipientTargetId(3L)).thenReturn(false);

            targetService.deleteTarget(3L);

            verify(targetRepository).delete(eq(target));
        }

        @Test
        void delete_target_in_use() {
            Target target = target(3L, "바람");
            when(targetRepository.findById(3L)).thenReturn(Optional.of(target));
            when(wishRepository.existsByRecipientTargetId(3L)).thenReturn(true);

            assertThatThrownBy(() -> targetService.deleteTarget(3L))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_IN_USE));
        }
    }
}
