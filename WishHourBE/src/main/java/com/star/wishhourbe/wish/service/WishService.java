package com.star.wishhourbe.wish.service;

import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.wish.dto.SentWishDto;
import com.star.wishhourbe.wish.dto.SentWishSearchRequest;
import com.star.wishhourbe.wish.dto.WishDto;
import com.star.wishhourbe.wish.dto.WishSearchRequest;

public interface WishService {

    CursorPageResponse<WishDto> searchWishes(WishSearchRequest request);

    CursorPageResponse<SentWishDto> searchSentWishes(Long userId, SentWishSearchRequest request);
}
