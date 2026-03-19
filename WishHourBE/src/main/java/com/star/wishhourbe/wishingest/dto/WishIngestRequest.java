package com.star.wishhourbe.wishingest.dto;

import com.star.wishhourbe.wish.entity.RecipientType;
import jakarta.validation.constraints.NotBlank;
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

    private RecipientType recipientType;

    private Long recipientTargetId;

    private String shareToken;

    private Long eventId;
}
