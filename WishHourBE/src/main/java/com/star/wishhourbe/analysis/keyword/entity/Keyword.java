package com.star.wishhourbe.analysis.keyword.entity;

import com.star.wishhourbe.analysis.grouping.entity.KeywordGroup;
import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "keyword")
@AttributeOverride(name = "id", column = @Column(name = "keyword_id"))
public class Keyword extends BaseEntity {

    @Column(name = "group_id")
    private Long groupId;

    @Column(name = "keyword", nullable = false)
    private String keyword;
}