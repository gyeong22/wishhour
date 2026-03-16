package com.star.wishhourbe.sharelink.service;

import com.star.wishhourbe.sharelink.dto.ShareLinkCreateResponse;
import com.star.wishhourbe.sharelink.dto.ShareLinkDetailResponse;

public interface ShareLinkService {
    ShareLinkCreateResponse createShareLink(Long eventId, Long userId);

    ShareLinkDetailResponse getShareLink(String token);
}
