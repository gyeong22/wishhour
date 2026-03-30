package com.star.wishhourbe.wish.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishCreateByLinkRequest {

    @NotBlank(message = "소원 내용은 비어있을 수 없습니다.")
    @Size(max = 300, message = "소원 내용은 300자 이하여야 합니다.")
    private String content;

    @NotNull(message = "닉네임은 필수입니다.")
    @Size(max = 20, message = "닉네임은 20자 이하여야 합니다.")
    private String nickname;

    private Long categoryId;
}

