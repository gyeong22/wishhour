package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.WishStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class WishStatusUpdateResponse {
    private Long wishId;
    private WishStatus status;
    private Instant updatedAt;
}
