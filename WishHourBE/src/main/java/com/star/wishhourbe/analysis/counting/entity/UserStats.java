package com.star.wishhourbe.analysis.counting.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_stats")
@Getter
@AttributeOverride(name = "id", column = @Column(name = "user_stats_id"))
@NoArgsConstructor
public class UserStats extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "group_id", nullable = false)
    private Long groupId;

    @Column(name = "count", nullable = false)
    private Long count;

    @Column(name = "rank", nullable = false)
    private Integer rank;

    @Column(name = "event_id", nullable = false)
    private Long eventId;
}
