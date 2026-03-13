package com.star.wishhourbe.global.auth.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class EmailCheckResponseDto {

    @JsonProperty("has_email")
    private boolean hasEmail;

}
