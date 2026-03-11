package com.star.wishhourbe.global.auth.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record EmailCheckResponseDto(

        @JsonProperty("has_email")
        boolean hasEmail
) {
}
