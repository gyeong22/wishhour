package com.star.wishhourbe.wish.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.target.entity.Target;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 소원(Wish) 엔티티
 *
 * 사용자가 작성한 소원을 나타냅니다.
 * 수신자는 유저(USER) 또는 비유저 대상(TARGET)입니다.
 */
@Entity
@Table(name = "wish")
@AttributeOverride(name = "id", column = @Column(name = "wish_id"))
@Getter
@NoArgsConstructor
public class Wish extends BaseEntity {

    @Column(name = "writer_user_id")
    private Long writerUserId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id")
    private Country country;

    @Column(name = "content", nullable = false)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private WishStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_target_id")
    private Target recipientTarget;

    @Column(name = "recipient_user_id")
    private Long recipientUserId;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_type", nullable = false)
    private RecipientType recipientType;

    private Wish(Long writerUserId, Country country, String content, WishStatus status,
                 Target recipientTarget, Long recipientUserId, RecipientType recipientType) {
        this.writerUserId = writerUserId;
        this.country = country;
        this.content = content;
        this.status = status;
        this.recipientTarget = recipientTarget;
        this.recipientUserId = recipientUserId;
        this.recipientType = recipientType;
    }

    public static Wish create(Long writerUserId, Country country, String content,
                              Target recipientTarget, Long recipientUserId, RecipientType recipientType) {
        return new Wish(
                writerUserId,
                country,
                content,
                WishStatus.ACTIVE,
                recipientTarget,
                recipientUserId,
                recipientType
        );
    }
}
