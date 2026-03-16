package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.WishStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class WishStatusUpdateRequest {
    @NotNull(message = "status는 필수입니다.")
    private WishStatus status;
}
