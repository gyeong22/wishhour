package com.star.wishhourbe.target.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TargetCreateRequest {

    @NotBlank(message = "대상 이름은 비어 있을 수 없습니다.")
    @Size(max = 100, message = "대상 이름은 100자 이하여야 합니다.")
    private String name;
}
