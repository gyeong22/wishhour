package com.star.wishhourbe.wishingest.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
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
            Long wishId = createWishByRecipientType(wishRaw);
            wishRaw.markProcessed(wishId);
        } catch (Exception e) {
            wishRaw.markFailed(e.getMessage());
            throw e;
        }
    }

    private Long createWishByRecipientType(WishRaw wishRaw) {
        RecipientType recipientType = wishRaw.getRecipientType();
        if (recipientType == null) {
            recipientType = RecipientType.TARGET;
        }

        if (recipientType == RecipientType.TARGET) {
            WishCreateRequest request = new WishCreateRequest();
            request.setNickname(wishRaw.getNickname());
            request.setContent(wishRaw.getContent());
            request.setRecipientTargetId(wishRaw.getRecipientTargetId());
            request.setEventId(wishRaw.getEventId());
            return wishService.createWish(request);
        }

        if (recipientType == RecipientType.USER) {
            String shareToken = wishRaw.getShareToken();
            if (shareToken == null || shareToken.isBlank()) {
                throw new CustomException(ErrorCode.INVALID_INPUT);
            }
            WishCreateByLinkRequest request = new WishCreateByLinkRequest();
            request.setNickname(wishRaw.getNickname());
            request.setContent(wishRaw.getContent());
            return wishService.createWishByLink(shareToken, request);
        }

        throw new CustomException(ErrorCode.INVALID_INPUT);
    }
}
