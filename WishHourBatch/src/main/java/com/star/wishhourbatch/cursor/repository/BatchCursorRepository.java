package com.star.wishhourbatch.cursor.repository;

import com.star.wishhourbatch.cursor.entity.BatchCursor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BatchCursorRepository extends JpaRepository<BatchCursor, String> {
}
