package com.star.wishhourbatch.wish.entity;

import com.star.wishhourbatch.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 소원(Wish) 엔티티
 * 사용자가 작성한 소원을 나타냅니다.
 * 수신자는 유저(USER) 또는 비유저 대상(TARGET)입니다.
 */
@Entity
@Table(name = "wish")
@Getter
@NoArgsConstructor
@AttributeOverride(name = "id", column = @Column(name = "wish_id"))
public class Wish extends BaseEntity {

    @Column(name = "writer_user_id")
    private Long writerUserId;

    @Column(name = "country_id", nullable = true) // TODO nullable false
    private Long countryId;

//    @Column(name = "category_id", nullable = true)
//    private Long categoryId;

    @Column(name = "nickname")
    private String nickname;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private WishStatus status;

    @Column(name = "recipient_target_id")
    private Long recipientTargetId;

    @Column(name = "recipient_user_id")
    private Long recipientUserId;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_type", nullable = false)
    private RecipientType recipientType;

    @Column(name = "share_link_id", nullable = true)
    private Long shareLinkId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Builder
    public Wish(
            Long writerUserId,
            Long countryId,
            String nickname,
            String content,
            WishStatus status,
            Long recipientTargetId,
            Long recipientUserId,
            RecipientType recipientType,
            Long shareLinkId,
            Long eventId
//            Long categoryId
    ) {
        this.writerUserId = writerUserId;
        this.countryId = countryId;
        this.nickname = nickname;
        this.content = content;
        this.status = status;
        this.recipientTargetId = recipientTargetId;
        this.recipientUserId = recipientUserId;
        this.recipientType = recipientType;
        this.shareLinkId = shareLinkId;
        this.eventId = eventId;
//        this.categoryId = categoryId;
        validateRecipient();
    }

    public void updateContent(String content) {
        this.content = content;
    }

    public void updateStatus(WishStatus status) {
        this.status = status;
    }

    private void validateRecipient() {
        if (recipientType == RecipientType.USER) {
            if (recipientUserId == null || recipientTargetId != null) {
                throw new IllegalArgumentException("USER 타입이면 recipient_user_id만 있어야 합니다.");
            }
        }

        if (recipientType == RecipientType.TARGET) {
            if (recipientTargetId == null || recipientUserId != null) {
                throw new IllegalArgumentException("TARGET 타입이면 recipient_target_id만 있어야 합니다.");
            }
        }
    }
}
