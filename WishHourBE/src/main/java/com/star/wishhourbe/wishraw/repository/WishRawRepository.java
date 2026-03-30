package com.star.wishhourbe.wishraw.repository;

import com.star.wishhourbe.wishraw.entity.WishRaw;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface WishRawRepository extends JpaRepository<WishRaw, Long> {

    Optional<WishRaw> findByIdempotencyKey(String idempotencyKey);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select wr from WishRaw wr where wr.id = :id")
    Optional<WishRaw> findByIdForUpdate(@Param("id") Long id);
}
