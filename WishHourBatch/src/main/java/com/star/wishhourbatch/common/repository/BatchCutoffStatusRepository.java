package com.star.wishhourbatch.common.repository;

import com.star.wishhourbatch.common.entity.BatchCutoffStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BatchCutoffStatusRepository extends JpaRepository<BatchCutoffStatus, String> {
}
