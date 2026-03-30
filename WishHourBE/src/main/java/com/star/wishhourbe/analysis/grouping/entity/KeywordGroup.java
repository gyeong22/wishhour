package com.star.wishhourbe.analysis.grouping.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
/*
    키워드 그룹 별 소원 개수 SQL
    SELECT
        kg.group_id,
        kg.representation_name,
        COUNT(DISTINCT wk.wish_id) AS wish_count
    FROM keyword_group kg
    JOIN keyword_group_member kgm
        ON kg.group_id = kgm.group_id
    JOIN wish_keywords wk
        ON kgm.keyword_id = wk.keyword_id
    GROUP BY kg.group_id, kg.representation_name
    ORDER BY wish_count DESC;

    그룹핑 안됐으면
    키워드별 소원 수 SQL

    SELECT
        k.keyword_id,
        k.keyword,
        COUNT(DISTINCT wk.wish_id) AS wish_count
    FROM keyword k
    JOIN wish_keywords wk
        ON k.keyword_id = wk.keyword_id
    GROUP BY k.keyword_id, k.keyword
    ORDER BY wish_count DESC;
 */
@Getter
@Entity
@Table(name = "keyword_group")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AttributeOverride(name = "id", column = @Column(name = "group_id"))
public class KeywordGroup extends BaseEntity {

    @Column(name = "representation_name", nullable = false, length = 100)
    private String representationName;

    public KeywordGroup(String representationName) {
        this.representationName = representationName;
    }

    public void updateRepresentationName(String representationName) {
        this.representationName = representationName;
    }
}