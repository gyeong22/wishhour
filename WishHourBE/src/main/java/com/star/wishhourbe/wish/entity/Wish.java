package com.star.wishhourbe.wish.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.target.entity.Target;
import jakarta.persistence.*;
import lombok.*;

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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = true) // TODO nullable false
    private Country country;

    @Column(name = "nickname")
    private String nickname;

    @Column(name = "content", nullable = false)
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
    private Long event_id;

    @Builder
    public Wish(
            Long writerUserId,
            Country country,
            String nickname,
            String content,
            WishStatus status,
            Long recipientTargetId,
            Long recipientUserId,
            RecipientType recipientType,
            Long shareLinkId,
            Long eventId
    ) {
        this.writerUserId = writerUserId;
        this.country = country;
        this.nickname = nickname;
        this.content = content;
        this.status = status;
        this.recipientTargetId = recipientTargetId;
        this.recipientUserId = recipientUserId;
        this.recipientType = recipientType;
        this.shareLinkId = shareLinkId;
        this.event_id = eventId;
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