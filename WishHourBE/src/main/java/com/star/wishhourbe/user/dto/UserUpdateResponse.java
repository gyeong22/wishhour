package com.star.wishhourbe.user.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Builder
@Setter
@Getter
public class UserUpdateResponse {
    private Long userId;
    private String nickname;
    private Boolean allowAnonymousWish;
    private Instant updatedAt;
}
