package com.star.wishhourbe.user.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class UserPasswordUpdateResponse {

    private Long userId;

    private Instant updatedAt;
}