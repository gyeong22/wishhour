package com.star.wishhourbe.wishraw.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import com.star.wishhourbe.wish.entity.RecipientType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
        name = "wish_raw",
        indexes = {
                @Index(name = "idx_wish_raw_status", columnList = "status"),
                @Index(name = "idx_wish_raw_processed_wish_id", columnList = "processed_wish_id")
        }
)
@Getter
@NoArgsConstructor
public class WishRaw extends BaseEntity {

    @Column(name = "idempotency_key", nullable = false, unique = true, length = 128)
    private String idempotencyKey;

    @Column(name = "nickname", nullable = false, length = 8)
    private String nickname;

    @Column(name = "content", nullable = false, length = 1000)
    private String content;

    @Column(name = "recipient_target_id")
    private Long recipientTargetId;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_type", nullable = false, length = 20)
    private RecipientType recipientType;

    @Column(name = "share_token", length = 100)
    private String shareToken;

    @Column(name = "event_id")
    private Long eventId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private WishRawStatus status;

    @Column(name = "processed_wish_id")
    private Long processedWishId;

    @Column(name = "process_error", length = 1000)
    private String processError;

    @Column(name = "writer_user_id")
    private Long writerUserId;

    @Column(name = "category_id")
    private Long categoryId;

    @Builder
    public WishRaw(
            String idempotencyKey,
            String nickname,
            String content,
            Long recipientTargetId,
            RecipientType recipientType,
            String shareToken,
            Long eventId,
            WishRawStatus status,
            Long writerUserId,
            Long categoryId
    ) {
        this.idempotencyKey = idempotencyKey;
        this.nickname = nickname;
        this.content = content;
        this.recipientTargetId = recipientTargetId;
        this.recipientType = recipientType;
        this.shareToken = shareToken;
        this.eventId = eventId;
        this.status = status;
        this.writerUserId = writerUserId;
        this.categoryId = categoryId;
    }

    public void markProcessed(Long wishId) {
        this.status = WishRawStatus.PROCESSED;
        this.processedWishId = wishId;
        this.processError = null;
    }

    public void markFailed(String errorMessage) {
        this.status = WishRawStatus.FAILED;
        this.processError = errorMessage;
    }
}
