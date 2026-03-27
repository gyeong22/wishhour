package com.star.wishhourbatch.moderation.repository;

import com.star.wishhourbatch.moderation.entity.ModerationResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ModerationRepository extends JpaRepository<ModerationResult, Long> {

}
