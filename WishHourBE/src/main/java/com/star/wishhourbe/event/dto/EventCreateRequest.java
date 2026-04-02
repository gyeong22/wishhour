package com.star.wishhourbe.event.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * 이벤트 생성 요청 DTO
 * 클라이언트에서 KST 기준 시간을 "2026-04-02T15:00:00" 형식으로 전달하면,
 * Jackson이 @JsonFormat의 timezone 설정에 따라 자동으로 UTC Instant로 변환(@JsonFormat(...))합니다.
 */
@Getter
@Setter
public class EventCreateRequest {

    @NotBlank(message = "이벤트 이름은 필수입니다.")
    private String name;

    @NotNull(message = "개최 연도는 필수입니다.")
    private Integer year;

    /** 이벤트 시작 시각 (KST 기준, 자동으로 UTC Instant로 변환됨) */
    @NotNull(message = "이벤트 시작 시각은 필수입니다.")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss", timezone = "Asia/Seoul")
    private Instant startAt;

    /** 이벤트 종료 시각 (KST 기준, 자동으로 UTC Instant로 변환됨) */
    @NotNull(message = "이벤트 종료 시각은 필수입니다.")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss", timezone = "Asia/Seoul")
    private Instant endsAt;
}
