package com.star.wishhourbatch.common.repository;

import com.star.wishhourbatch.common.entity.BatchCountingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BatchCountingStatusRepository extends JpaRepository<BatchCountingStatus, Long> {

    Optional<BatchCountingStatus> findByEventId(Long eventId);
}
