package com.star.wishhourbe.user.dto;

import com.star.wishhourbe.user.entity.Role;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Builder
@Getter
public class UserInfoResponse {
    private Long userId;
    private String email;
    private String nickname;
    private Role role;
    private Boolean allowAnonymousWish;
    private Instant craetedAt;
    private Instant updatedAt;
}
