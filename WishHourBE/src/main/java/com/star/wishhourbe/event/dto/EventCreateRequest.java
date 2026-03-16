package com.star.wishhourbe.event.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class EventCreateRequest {

    @NotBlank(message = "이벤트 이름은 필수입니다.")
    private String name;

    @NotNull(message = "개최 연도는 필수입니다.")
    private Integer year;

    @NotNull(message = "이벤트 시작 시각은 필수입니다.")
    private Instant startAt;

    @NotNull(message = "이벤트 종료 시각은 필수입니다.")
    private Instant endsAt;
}
