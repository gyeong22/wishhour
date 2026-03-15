package com.star.wishhourbe.shareLink.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "share_link",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_share_link_token", columnNames = "token"),
                @UniqueConstraint(name = "uk_share_link_user_event", columnNames = {"user_id", "event_id"})
        }
)
@Getter
@NoArgsConstructor
@AttributeOverride(name = "id", column = @Column(name = "share_link_id"))
public class ShareLink extends BaseEntity {

    @Column(name = "token", nullable = false, length = 100)
    private String token;

    @Column(name = "expire_at", nullable = false)
    private Instant expireAt;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Builder
    public ShareLink(
            String token,
            Instant expireAt,
            Long userId,
            Long eventId
    ) {
        this.token = token;
        this.expireAt = expireAt;
        this.userId = userId;
        this.eventId = eventId;
        this.isActive = true;
    }

    public void deactivate() {
        this.isActive = false;
    }

    public boolean isExpired() {
        return expireAt.isBefore(Instant.now());
    }
}