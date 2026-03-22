package com.star.wishhourbe.inquiry.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 문의(Inquire) 엔티티
 *
 * 사용자의 문의 사항을 기록합니다.
 */
@Entity
@Table(name = "inquire")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AttributeOverride(name="id", column=@Column(name="inquiry_id"))
public class Inquiry extends BaseEntity {

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "content", nullable = false, length=200)
    private String content;

    @Column(name = "email", length = 255)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private InquiryStatus status;

    @Builder
    private Inquiry(Long userId, String content, String email, InquiryStatus status) {
        this.userId = userId;
        this.content = content;
        this.email = email;
        this.status = status;
    }

    public static Inquiry create(Long userId, String content, String email) {
        return Inquiry.builder()
                .userId(userId)
                .content(content)
                .email(email)
                .status(InquiryStatus.PENDING)
                .build();
    }

}
