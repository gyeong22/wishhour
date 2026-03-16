package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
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
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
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
            request.setName("  tree  ");

            when(targetRepository.save(any(Target.class))).thenAnswer(invocation -> {
                Target saved = invocation.getArgument(0);
                ReflectionTestUtils.setField(saved, "id", 10L);
                return saved;
            });

            Long createdId = targetService.createTarget(request);

            assertThat(createdId).isEqualTo(10L);
        }
    }

    @Nested
    class Read {

        @Test
        void get_success() {
            when(targetRepository.findById(1L)).thenReturn(Optional.of(target(1L, "sea")));

            TargetDetailResponse result = targetService.getTarget(1L);

            assertThat(result.getTargetId()).isEqualTo(1L);
            assertThat(result.getName()).isEqualTo("sea");
        }

        @Test
        void get_not_found() {
            when(targetRepository.findById(1L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> targetService.getTarget(1L))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_NOT_FOUND));
        }

        @Test
        void get_by_name_returns_cursor_page() {
            when(targetRepository.findByNameOrderByIdAsc(eq("pear"), any(Pageable.class)))
                    .thenReturn(List.of(
                            target(10L, "pear"),
                            target(11L, "pear"),
                            target(12L, "pear")
                    ));

            CursorPageResponse<TargetDetailResponse> result = targetService.getTargetByName("pear", null, 2);

            assertThat(result.getItems()).hasSize(2);
            assertThat(result.getItems().get(0).getTargetId()).isEqualTo(10L);
            assertThat(result.getItems().get(1).getTargetId()).isEqualTo(11L);
            assertThat(result.isHasNext()).isTrue();
            assertThat(result.getNextCursor()).isEqualTo("11");
        }

        @Test
        void get_by_name_next_page() {
            when(targetRepository.findByNameAndIdGreaterThanOrderByIdAsc(eq("pear"), eq(11L), any(Pageable.class)))
                    .thenReturn(List.of(target(12L, "pear")));

            CursorPageResponse<TargetDetailResponse> result = targetService.getTargetByName("pear", "11", 2);

            assertThat(result.getItems()).hasSize(1);
            assertThat(result.getItems().get(0).getTargetId()).isEqualTo(12L);
            assertThat(result.isHasNext()).isFalse();
            assertThat(result.getNextCursor()).isNull();
        }

        @Test
        void get_by_name_empty_returns_empty_page() {
            when(targetRepository.findByNameOrderByIdAsc(eq("unknown"), any(Pageable.class))).thenReturn(List.of());

            CursorPageResponse<TargetDetailResponse> result = targetService.getTargetByName("unknown", null, 10);

            assertThat(result.getItems()).isEmpty();
            assertThat(result.isHasNext()).isFalse();
            assertThat(result.getNextCursor()).isNull();
        }

        @Test
        void get_by_name_blank_throws_invalid_input() {
            assertThatThrownBy(() -> targetService.getTargetByName(" ", null, 10))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT));
        }

        @Test
        void get_by_name_invalid_cursor() {
            assertThatThrownBy(() -> targetService.getTargetByName("pear", "bad", 10))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.INVALID_CURSOR));
        }
    }

    @Nested
    class Update {

        @Test
        void update_success() {
            Target target = target(2L, "sky");
            TargetUpdateRequest request = new TargetUpdateRequest();
            request.setName("  night sky");

            when(targetRepository.findById(2L)).thenReturn(Optional.of(target));

            TargetDetailResponse result = targetService.updateTarget(2L, request);

            assertThat(result.getName()).isEqualTo("night sky");
            assertThat(target.getName()).isEqualTo("night sky");
        }

        @Test
        void update_same_name() {
            Target target = target(2L, "sky");
            TargetUpdateRequest request = new TargetUpdateRequest();
            request.setName(" sky ");

            when(targetRepository.findById(2L)).thenReturn(Optional.of(target));

            TargetDetailResponse result = targetService.updateTarget(2L, request);

            assertThat(result.getName()).isEqualTo("sky");
        }
    }

    @Nested
    class Delete {

        @Test
        void delete_success() {
            Target target = target(3L, "wind");
            when(targetRepository.findById(3L)).thenReturn(Optional.of(target));
            when(wishRepository.existsByRecipientTargetId(3L)).thenReturn(false);

            targetService.deleteTarget(3L);

            verify(targetRepository).delete(eq(target));
        }

        @Test
        void delete_target_in_use() {
            Target target = target(3L, "wind");
            when(targetRepository.findById(3L)).thenReturn(Optional.of(target));
            when(wishRepository.existsByRecipientTargetId(3L)).thenReturn(true);

            assertThatThrownBy(() -> targetService.deleteTarget(3L))
                    .isInstanceOf(CustomException.class)
                    .satisfies(e -> assertThat(((CustomException) e).getErrorCode()).isEqualTo(ErrorCode.TARGET_IN_USE));
        }
    }
}
