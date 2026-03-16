package com.star.wishhourbe.event.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "event")
@Getter
@NoArgsConstructor
@AttributeOverride(name = "id", column = @Column(name = "event_id"))
public class Event extends BaseEntity {

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "year", nullable = false)
    private Integer year;

    @Column(name = "start_at", nullable = false)
    private Instant startAt;

    @Column(name = "ends_at", nullable = false)
    private Instant endsAt;

    @Builder
    public Event(String name, Integer year, Instant startAt, Instant endsAt) {
        this.name = name;
        this.year = year;
        this.startAt = startAt;
        this.endsAt = endsAt;
    }

    public void updateName(String name) {
        this.name = name;
    }

    public void updateYear(Integer year) {
        this.year = year;
    }

    public void updateStartAt(Instant startAt) {
        this.startAt = startAt;
    }

    public void updateEndsAt(Instant endsAt) {
        this.endsAt = endsAt;
    }
}