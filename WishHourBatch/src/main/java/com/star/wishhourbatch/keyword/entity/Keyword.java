package com.star.wishhourbatch.keyword.entity;

import com.star.wishhourbatch.common.BaseEntity;
import jakarta.persistence.*;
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

    public Keyword(String keyword) {
        this.keyword = keyword;
    }
}
