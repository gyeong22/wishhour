package com.star.wishhourbe.wishingest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class WishIngestRequest {

    @NotBlank(message = "content is required")
    @Size(max = 1000, message = "content must be <= 1000 chars")
    private String content;

    @NotBlank(message = "nickname is required")
    @Size(max = 100, message = "nickname must be <= 100 chars")
    private String nickname;

    @NotNull(message = "recipientTargetId is required")
    private Long recipientTargetId;

    private Long eventId;
}

