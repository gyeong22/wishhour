package com.star.wishhourbe.moderation.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "moderation_result")
@NoArgsConstructor
@Setter
@AttributeOverride(name = "id", column = @Column(name = "moderation_id"))
public class ModerationResult extends BaseEntity  {
    @Column(name = "wish_id")
    private Long wishId;

    @Column(name = "score")
    private Double score;

    @Builder
    public ModerationResult(Long wishId, Double score) {
        this.wishId = wishId;
        this.score = score;
    }
}
