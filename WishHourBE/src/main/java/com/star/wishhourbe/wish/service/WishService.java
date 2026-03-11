package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.wish.dto.*;

public interface WishService {

    CursorPageResponse<WishDto> searchWishes(WishSearchRequest request);

    CursorPageResponse<SentWishDto> searchSentWishes(Long userId, SentWishSearchRequest request);

    OffsetPageResponse<InboxWishDto> searchInboxWishes(Long userId, InboxWishSearchRequest request);
}
