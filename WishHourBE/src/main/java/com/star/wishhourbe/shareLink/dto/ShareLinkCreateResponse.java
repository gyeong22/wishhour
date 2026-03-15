package com.star.wishhourbe.shareLink.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class ShareLinkCreateResponse {
    private Long shareLinkId;
    private Long eventId;
    private Long userId;
    private String token;
    private String shareUrl;
    private Instant expireAt;
    private Boolean isActive;
}
