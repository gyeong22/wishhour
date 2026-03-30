package com.star.wishhourbe.analysis.counting.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
        name = "user_keyword_total",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_keyword_total_user_keyword_event",
                        columnNames = {"user_id", "keyword_id", "event_id"}
                )
        }
)
@Getter
@AttributeOverride(name = "id", column = @Column(name = "user_keyword_total_id"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserKeywordTotal extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "keyword_id", nullable = false)
    private Long keywordId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Column(name = "total_count", nullable = false)
    private long totalCount;

    @Builder
    public UserKeywordTotal(Long userId, Long keywordId, Long eventId, long totalCount) {
        this.userId = userId;
        this.keywordId = keywordId;
        this.eventId = eventId;
        this.totalCount = totalCount;
    }

    public void updateTotalCount(long totalCount) {
        this.totalCount = totalCount;
    }

    public void incrementTotalCount(long amount) {
        this.totalCount += amount;
    }
}
