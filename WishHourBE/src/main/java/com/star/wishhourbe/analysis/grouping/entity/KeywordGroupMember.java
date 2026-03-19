package com.star.wishhourbe.analysis.grouping.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Getter
@Entity
@Table(
        name = "keyword_group_member",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_keyword_group_member_group_keyword",
                        columnNames = {"group_id", "keyword_id"}
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AttributeOverride(name = "id", column = @Column(name = "keyword_group_member_id"))
public class KeywordGroupMember extends BaseEntity {

    @Column(name = "group_id", nullable = false)
    private Long groupId;

    @Column(name = "keyword_id", nullable = false)
    private Long keywordId;

    @Column(name = "is_representative", nullable = false)
    private Boolean isRepresentative = false;

    @Column(name = "similarity_score", precision = 10, scale = 6)
    private BigDecimal similarityScore;

    public KeywordGroupMember(
            Long groupId,
            Long keywordId,
            Boolean isRepresentative,
            BigDecimal similarityScore
    ) {
        this.groupId = groupId;
        this.keywordId = keywordId;
        this.isRepresentative = isRepresentative;
        this.similarityScore = similarityScore;
    }
}