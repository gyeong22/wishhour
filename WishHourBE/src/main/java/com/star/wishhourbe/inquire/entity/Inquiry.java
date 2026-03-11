package com.star.wishhourbe.inquire.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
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
@NoArgsConstructor
public class Inquiry extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "inquiry_category", nullable = false)
    private InquiryCategory inquiryCategory;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "is_secret", nullable = false)
    private Boolean isSecret;
}
