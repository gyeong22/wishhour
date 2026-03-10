package com.star.wishhourbe.countrymvp.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * MVP wish creation request.
 * country is intentionally omitted and resolved from client IP in BE.
 */
public record CreateWishRequest(
        @NotBlank String targetName,
        @NotBlank String categoryCode
) {
}

