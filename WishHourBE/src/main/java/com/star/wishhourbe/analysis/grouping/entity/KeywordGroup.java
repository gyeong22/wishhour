package com.star.wishhourbe.analysis.grouping.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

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