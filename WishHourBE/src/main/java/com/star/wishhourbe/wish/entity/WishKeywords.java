package com.star.wishhourbe.wish.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(
        name = "wish_keyworsd",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_wish_keyword_wish_keyword",
                        columnNames = {"wish_id", "keyword_id"}
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AttributeOverride(name = "id", column = @Column(name = "wish_keyword_id"))
public class WishKeywords extends BaseEntity {

    @Column(name = "wish_id", nullable = false)
    private Long wishId;

    @Column(name = "keyword_id", nullable = false)
    private Long keywordId;

    public WishKeywords(Long wishId, Long keywordId) {
        this.wishId = wishId;
        this.keywordId = keywordId;
    }
}