package com.star.wishhourbe.user.dto;

import lombok.Builder;
import lombok.Setter;

import java.time.Instant;

@Builder
@Setter
public class UserUpdateResponse {
    private Long userId;
    private String nickname;
    private Boolean allowAnonymousWish;
    private Instant updatedAt;
}
