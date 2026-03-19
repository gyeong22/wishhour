package com.star.wishhourbe.wishingest.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.target.entity.Target;
import com.star.wishhourbe.target.repository.TargetRepository;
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
            Target target = targetRepository.getById(wishRaw.getRecipientTargetId());

            WishCreateRequest request = new WishCreateRequest();
            request.setNickname(wishRaw.getNickname());
            request.setContent(wishRaw.getContent());
            request.setRecipientTarget(target.getName());
            request.setEventId(wishRaw.getEventId());

            Long wishId = wishService.createWish(request, wishRaw.getWriterUserId());
            wishRaw.markProcessed(wishId);
        } catch (Exception e) {
            wishRaw.markFailed(e.getMessage());
            throw e;
        }
    }
}
