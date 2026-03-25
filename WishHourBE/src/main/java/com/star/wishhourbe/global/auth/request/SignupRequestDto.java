package com.star.wishhourbe.global.auth.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignupRequestDto(
        @Email
        @NotBlank
        String email,

        @NotBlank
        @Size(min = 8, max = 20, message = "비밀번호는 8자 이상 20자 이하여야 합니다")
        @Pattern(
            regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,20}$",
            message = "비밀번호는 영어와 숫자를 포함해야 합니다"
        )
        String password,

        @NotBlank
        @Size(min = 2, max = 20, message = "닉네임은 2자 이상 8자 이하여야 합니다")
        @Pattern(
            regexp = "^[a-zA-Z0-9가-힣]{2,20}$",
            message = "닉네임은 영문, 숫자, 한글만 사용 가능합니다"
        )
        String nickname

) {}
