package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.user.entity.Role;
import com.star.wishhourbe.wish.dto.*;
import jakarta.validation.Valid;

import java.util.List;

public interface WishService {

    Long createWish(WishCreateRequest request, Long userId);

    CursorPageResponse<WishSummaryResponse> searchWishes(WishSearchRequest request);

    CursorPageResponse<WishSummaryResponse> searchSentWishes(Long userId, SentWishSearchRequest request);

    OffsetPageResponse<WishSummaryResponse> searchInboxWishes(Long userId, InboxWishSearchRequest request);

//    WishDetailResponse getWish(Long wishId);

    List<RealtimeWishDto> getRealtimeWishes(int size);

    WishStatusUpdateResponse patchWishStatus(Long wishId, @Valid WishStatusUpdateRequest request, Long userId);

    Long createWishByLink(String token, WishCreateByLinkRequest request, Long userId);

    WishDetailResponse getWish(Long wishId, Long userId, Role role);
}
