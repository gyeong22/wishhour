package com.star.wishhourbe.analysis.counting.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "target_stats")
@Getter
@AttributeOverride(name = "id", column = @Column(name = "target_stats_id"))
@NoArgsConstructor
public class TargetStats extends BaseEntity {

    @Column(name = "stats_type", nullable = false)
    private String statsType;

    @Column(name = "entity_value", nullable = false)
    private String entityValue;

    @Column(name = "count", nullable = false)
    private Long count;

    @Column(name = "rank", nullable = false)
    private Integer rank;

    @Column(name = "event_id", nullable = false)
    private Long eventId;
}
