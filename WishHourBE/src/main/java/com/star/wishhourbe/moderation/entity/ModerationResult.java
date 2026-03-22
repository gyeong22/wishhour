package com.star.wishhourbe.moderation.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "moderation_result")
@AttributeOverride(name = "id", column = @Column(name = "moderation_id"))
public class ModerationResult extends BaseEntity  {
    @Column(name = "wish_id")
    private Long wishId;

    @Column(name = "score")
    private Double score;
}
