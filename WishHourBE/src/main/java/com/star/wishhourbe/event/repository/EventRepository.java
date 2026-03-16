package com.star.wishhourbe.event.repository;

import com.star.wishhourbe.event.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
}
