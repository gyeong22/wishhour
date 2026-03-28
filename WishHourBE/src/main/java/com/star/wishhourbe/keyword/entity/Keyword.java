package com.star.wishhourbe.keyword.entity;

import com.star.wishhourbe.analysis.grouping.entity.KeywordGroup;
import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "keyword")
@AttributeOverride(name = "id", column = @Column(name = "keyword_id"))
@NoArgsConstructor
public class Keyword extends BaseEntity {

    @Column(name = "group_id")
    private Long groupId;

    @Column(name = "keyword", nullable = false)
    private String keyword;

    @Builder
    public Keyword(String keyword) {
        this.keyword = keyword;
    }
}
