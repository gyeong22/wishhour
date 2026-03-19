package com.star.wishhourbe.wishingest.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.target.entity.Target;
import com.star.wishhourbe.target.repository.TargetRepository;
import com.star.wishhourbe.wish.dto.WishCreateByLinkRequest;
import com.star.wishhourbe.wish.dto.WishCreateRequest;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.service.WishService;
import com.star.wishhourbe.wishraw.entity.WishRaw;
import com.star.wishhourbe.wishraw.entity.WishRawStatus;
import com.star.wishhourbe.wishraw.repository.WishRawRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WishRawProcessorService {

    private final WishRawRepository wishRawRepository;
    private final WishService wishService;
    private final TargetRepository targetRepository;

    @Transactional(noRollbackFor = Exception.class)
    public void process(Long wishRawId) {
        WishRaw wishRaw = wishRawRepository.findByIdForUpdate(wishRawId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        if (wishRaw.getProcessedWishId() != null) {
            return;
        }

        if (wishRaw.getStatus() == WishRawStatus.FAILED) {
            return;
        }

        try {
            RecipientType recipientType = wishRaw.getRecipientType();
            Long wishId;

            if(recipientType==RecipientType.TARGET) {   // 1. 사물 대상
                WishCreateRequest request = WishCreateRequest.builder()
                        .content(wishRaw.getContent())
                        .nickname(wishRaw.getNickname())
                        .recipientTarget(wishRaw.getRecipientTarget())
                        .eventId(wishRaw.getEventId())
                        .categoryId(wishRaw.getCategoryId())
                        .build();
                wishId = wishService.createWish(request, wishRaw.getWriterUserId());
            } else { // 2. 사람 대상
                WishCreateByLinkRequest request = WishCreateByLinkRequest.builder()
                        .content(wishRaw.getContent())
                        .nickname(wishRaw.getNickname())
                        .build();
                wishId = wishService.createWishByLink(wishRaw.getShareToken(), request, wishRaw.getWriterUserId());
            }

            wishRaw.markProcessed(wishId);
        } catch (Exception e) {
            wishRaw.markFailed(e.getMessage());
            throw e;
        }
    }
}
