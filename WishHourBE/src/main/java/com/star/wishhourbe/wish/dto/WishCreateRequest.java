package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.RecipientType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class WishCreateRequest {
    @NotBlank(message = "소원 내용은 비어있을 수 없습니다.")
    @Size(max = 1000, message = "소원 내용은 1000자 이하여야 합니다.")
    private String content;

    @NotNull(message = "닉네임은 필수입니다.")
    @Size(max = 8, message = "닉네임은 8자 이하여야 합니다.")
    private String nickname;

    @Size(max = 8, message = "소원 대상은 8자 이하여야 합니다.")
    private String recipientTarget;

    private Long eventId;

    private Long categoryId;
}
